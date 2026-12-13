import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, ArrowUpRight, CalendarDays, ChevronRight, History, LoaderCircle,
  MessageCircle, Plus, Send, Trash2, UsersRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatCurrency';
import { getErrorMessage, isNetworkError } from '../../utils/errorHandler';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import { displayStayDay, validStay } from '../booking/stayDates';
import type {
  AssistantAction, AssistantClient, AssistantConversation, AssistantDraft, AssistantMessage, AssistantRoom,
} from './assistant.types';

const suggestions = [
  'Tìm phòng cho 2 người lớn',
  'Resort có những hạng phòng nào?',
  'Giờ nhận và trả phòng là mấy giờ?',
];

const messageLimit = 2_000;
const conversationPageSize = 20;
const messagePageSize = 50;
const dateTimeFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' });

interface ChatEntry {
  key: string;
  role: AssistantMessage['role'];
  content: string;
  rooms?: AssistantRoom[];
  actions?: AssistantAction[];
}

interface Thread {
  id: string | null;
  entries: ChatEntry[];
  page: number;
  oldestId?: number;
}

const newThread: Thread = { id: null, entries: [], page: -1 };

function historyEntries(rows: AssistantMessage[]): ChatEntry[] {
  return rows.toReversed().map(({ id, role, content }) => ({ key: `saved-${id}`, role, content }));
}

function assistantError(error: unknown, fallback: string) {
  return isNetworkError(error) ? fallback : getErrorMessage(error, fallback);
}

function guestCount(adults: number, children: number) {
  return `${adults} người lớn${children ? `, ${children} trẻ em` : ''}`;
}

function bookingPath(draft: AssistantDraft, demo: boolean) {
  if (!demo) return `/booking?${new URLSearchParams({ assistantDraftId: draft.draftId })}`;
  const params = new URLSearchParams({
    checkIn: draft.checkInDate, checkOut: draft.checkOutDate,
    adults: String(draft.adults), children: String(draft.children),
  });
  return `/booking?${params}`;
}

interface AssistantChatProps {
  api: AssistantClient;
  scope: string;
  demo: boolean;
  visible: boolean;
  onClose: () => void;
}

export function AssistantChat({ api, scope, demo, visible, onClose }: AssistantChatProps) {
  const queryClient = useQueryClient();
  const [thread, setThread] = useState<Thread>(newThread);
  const [showHistory, setShowHistory] = useState(false);
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<AssistantDraft | null>(null);
  const draftAttempt = useRef<{ criteria: string; key: string; expiresAt?: number } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AssistantConversation | null>(null);
  const [activity, setActivity] = useState<'sending' | 'opening' | 'older' | 'drafting' | 'deleting' | null>(null);
  const busy = useRef(false);
  const transcript = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const turns = useRef(0);
  const historyKey = ['assistant', scope, 'conversations'] as const;
  const history = useInfiniteQuery({
    queryKey: historyKey,
    queryFn: ({ pageParam, signal }) => api.listConversations(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (page, pages) => page.length === conversationPageSize ? pages.length : undefined,
    enabled: visible && showHistory,
    retry: false,
  });

  const latestEntry = thread.entries.at(-1)?.key;
  const draftId = draft?.draftId;
  useEffect(() => {
    if (!visible || showHistory || !transcript.current) return;
    transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [visible, showHistory, latestEntry, submitted, draftId]);

  async function run(action: NonNullable<typeof activity>, fallback: string, work: () => Promise<void>) {
    if (busy.current) return;
    busy.current = true;
    setActivity(action);
    setError('');
    try {
      await work();
    } catch (failure) {
      setError(assistantError(failure, fallback));
    } finally {
      busy.current = false;
      setActivity(null);
    }
  }

  function resetChat() {
    setThread(newThread);
    setText('');
    setDraft(null);
    setError('');
    setDeleteTarget(null);
    setShowHistory(false);
  }

  function send(value: string) {
    const message = value.trim();
    if (!message || message.length > messageLimit) return;
    void run('sending', 'Chưa thể kết nối với trợ lý. Vui lòng gửi lại sau.', async () => {
      setText(message);
      setSubmitted(message);
      try {
        const reply = await api.chat({ message, ...(thread.id ? { conversationId: thread.id } : {}) });
        const turn = ++turns.current;
        setThread((current) => ({
          ...current,
          id: reply.conversationId,
          entries: [
            ...current.entries,
            { key: `turn-${turn}-user`, role: 'USER', content: message },
            { key: `turn-${turn}-assistant`, role: 'ASSISTANT', content: reply.message, rooms: reply.rooms, actions: reply.actions },
          ],
        }));
        setDraft(null);
        setText('');
        void queryClient.invalidateQueries({ queryKey: historyKey });
      } finally {
        setSubmitted('');
      }
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(text);
  }

  function openConversation(conversation: AssistantConversation) {
    if (conversation.id === thread.id) {
      setError('');
      setShowHistory(false);
      return;
    }
    void run('opening', 'Chưa thể mở cuộc trò chuyện. Vui lòng thử lại.', async () => {
      const rows = await api.listMessages(conversation.id, 0);
      setThread({
        id: conversation.id,
        entries: historyEntries(rows),
        page: rows.length === messagePageSize ? 0 : -1,
        oldestId: rows.at(-1)?.id,
      });
      setText('');
      setDraft(null);
      setShowHistory(false);
    });
  }

  function loadOlder() {
    if (!thread.id || thread.page < 0) return;
    const id = thread.id;
    void run('older', 'Chưa thể tải tin nhắn cũ. Vui lòng thử lại.', async () => {
      const rows = await api.listMessages(id, thread.page + 1);
      const older = rows.filter((row) => thread.oldestId === undefined || row.id < thread.oldestId);
      setThread({
        ...thread,
        entries: [...historyEntries(older), ...thread.entries],
        page: rows.length === messagePageSize ? thread.page + 1 : -1,
        oldestId: older.at(-1)?.id ?? thread.oldestId,
      });
    });
  }

  function deleteConversation() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    void run('deleting', 'Chưa thể xóa cuộc trò chuyện. Vui lòng thử lại.', async () => {
      await api.deleteConversation(id);
      if (id === thread.id) {
        setThread(newThread);
        setDraft(null);
        setText('');
      }
      setDeleteTarget(null);
      await queryClient.invalidateQueries({ queryKey: historyKey });
    });
  }

  function prepareDraft(action: AssistantAction) {
    void run('drafting', 'Chưa thể tạo bản nháp. Vui lòng thử lại.', async () => {
      const criteria = JSON.stringify(action.payload);
      const previous = draftAttempt.current;
      const attempt = previous?.criteria === criteria && (previous.expiresAt ?? Infinity) > Date.now()
        ? previous : { criteria, key: crypto.randomUUID() };
      draftAttempt.current = attempt;
      try {
        const result = await api.createDraft(action.payload, attempt.key);
        draftAttempt.current = { ...attempt, expiresAt: Date.parse(result.expiresAt) };
        setDraft(result);
      } catch (failure) {
        if ((failure as { response?: { data?: { code?: number } } })?.response?.data?.code === 9006) {
          draftAttempt.current = null;
        }
        throw failure;
      }
    });
  }

  return (
    <>
      <div className="assistant-toolbar">
        <button type="button" disabled={!!activity} onClick={() => {
          setShowHistory(!showHistory);
          setError('');
          setDeleteTarget(null);
        }}>
          {showHistory ? <ArrowLeft size={17} aria-hidden="true" /> : <History size={17} aria-hidden="true" />}
          {showHistory ? 'Trò chuyện' : 'Lịch sử'}
        </button>
        <button type="button" disabled={!!activity} onClick={resetChat}>
          <Plus size={17} aria-hidden="true" /> Cuộc trò chuyện mới
        </button>
      </div>
      {showHistory ? (
        <section className="assistant-transcript assistant-history" aria-label="Lịch sử trò chuyện">
          <h3>Cuộc trò chuyện</h3>
          {history.isPending && <p className="assistant-status" role="status"><LoaderCircle size={17} /> Đang tải lịch sử…</p>}
          {history.isError && (
            <div className="assistant-history-error">
              <p role="alert">{assistantError(history.error, 'Chưa thể tải lịch sử. Vui lòng thử lại.')}</p>
              <button type="button" onClick={() => void history.refetch()}>Thử lại</button>
            </div>
          )}
          {history.isSuccess && !history.data.pages[0]?.length && <p>Chưa có cuộc trò chuyện nào.</p>}
          {history.data?.pages.flat().map((conversation) => (
            <div className="assistant-history-row" key={conversation.id}>
              {deleteTarget?.id === conversation.id ? (
                <div className="assistant-delete">
                  <span>Xóa cuộc trò chuyện này?</span>
                  <button type="button" disabled={!!activity} onClick={() => setDeleteTarget(null)}>Hủy</button>
                  <button type="button" disabled={!!activity} onClick={deleteConversation}>Xóa</button>
                </div>
              ) : (
                <>
                  <button type="button" className="assistant-history-open" disabled={!!activity}
                    onClick={() => openConversation(conversation)}>
                    <span>{conversation.title}</span>
                    <time dateTime={conversation.updatedAt}>{dateTimeFormat.format(new Date(conversation.updatedAt))}</time>
                  </button>
                  <button type="button" className="assistant-icon" disabled={!!activity}
                    aria-label={`Xóa cuộc trò chuyện ${conversation.title}`}
                    onClick={() => setDeleteTarget(conversation)}><Trash2 size={17} aria-hidden="true" /></button>
                </>
              )}
            </div>
          ))}
          {history.hasNextPage && (
            <button type="button" className="assistant-more" disabled={history.isFetching || !!activity}
              onClick={() => void history.fetchNextPage()}>Xem thêm cuộc trò chuyện</button>
          )}
          {(activity === 'opening' || activity === 'deleting') && (
            <p className="assistant-status" role="status"><LoaderCircle size={17} /> Đang xử lý…</p>
          )}
          {error && <p className="assistant-error" role="alert">{error}</p>}
        </section>
      ) : (
        <>
          <div className="assistant-transcript" ref={transcript} role="log" aria-label="Tin nhắn">
            {!thread.entries.length && !submitted && (
              <section className="assistant-intro">
                <span className="assistant-intro-icon"><MessageCircle size={25} aria-hidden="true" /></span>
                <h3>Bạn muốn tìm phòng thế nào?</h3>
                <p>Cho mình biết ngày lưu trú, số khách hoặc hạng phòng bạn quan tâm.</p>
                <div className="assistant-suggestions">
                  {suggestions.map((suggestion) => (
                    <button key={suggestion} type="button" disabled={!!activity} onClick={() => send(suggestion)}>
                      {suggestion}<ChevronRight size={16} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </section>
            )}
            {thread.page >= 0 && (
              <button type="button" className="assistant-more" disabled={!!activity} onClick={loadOlder}>
                {activity === 'older' ? 'Đang tải tin nhắn…' : 'Xem tin nhắn cũ hơn'}
              </button>
            )}
            {thread.entries.map((entry) => (
              <div key={entry.key} className={`assistant-entry assistant-entry--${entry.role.toLowerCase()}`}>
                <p className="assistant-bubble"><span className="sr-only">{entry.role === 'USER' ? 'Bạn' : 'Trợ lý'}: </span>{entry.content}</p>
                {entry.rooms?.map((room) => {
                  const action = entry.actions?.find(({ type, payload }) =>
                    type === 'PREPARE_BOOKING_DRAFT' && payload.roomTypeId === room.roomTypeId
                    && payload.checkInDate === room.checkInDate && payload.checkOutDate === room.checkOutDate
                    && payload.adults === room.adults && payload.children === room.children,
                  );
                  return <RoomSuggestion key={room.roomTypeId} room={room} action={action}
                    disabled={!!activity} onPrepare={prepareDraft} />;
                })}
              </div>
            ))}
            {submitted && <div className="assistant-entry assistant-entry--user"><p className="assistant-bubble">{submitted}</p></div>}
            {(activity === 'sending' || activity === 'drafting') && (
              <p className="assistant-status" role="status"><LoaderCircle size={17} aria-hidden="true" />
                {activity === 'sending' ? 'Đang trả lời…' : 'Đang kiểm tra và tạo bản nháp…'}
              </p>
            )}
            {draft && (
              <section className="assistant-draft" aria-label="Bản nháp đặt phòng">
                <h3>Bản nháp đặt phòng</h3>
                <h4>{draft.roomTypeName}</h4>
                <StaySummary stay={draft} />
                <div className="assistant-estimate">
                  <span>Tổng giá cơ bản ước tính</span><strong>{formatCurrency(draft.estimatedBaseTotal)}</strong>
                </div>
                <p>{draft.notice}</p>
                <Link className="ds-button ds-button--primary" to={bookingPath(draft, demo)} onClick={(event) => {
                  if (!draft.bookingId && (Date.parse(draft.expiresAt) <= Date.now() || !validStay(draft.checkInDate, draft.checkOutDate))) {
                    event.preventDefault();
                    setDraft(null);
                    setError('Bản nháp đã hết hạn. Hãy tạo bản nháp mới để tiếp tục.');
                    return;
                  }
                  onClose();
                }}>{demo ? 'Mở trang đặt phòng' : 'Tiếp tục đặt phòng'}<ArrowUpRight size={17} aria-hidden="true" /></Link>
              </section>
            )}
          </div>
          <form className="assistant-composer" onSubmit={submit}>
            {error && <p className="assistant-error" role="alert">{error}</p>}
            <label htmlFor={inputId} className="sr-only">Tin nhắn cho trợ lý</label>
            <div className="assistant-input-row">
              <textarea id={inputId} rows={2} maxLength={messageLimit} value={text}
                readOnly={!!activity} placeholder="Hỏi về phòng và kỳ nghỉ…"
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    send(text);
                  }
                }} />
              <button type="submit" disabled={!text.trim() || !!activity} aria-label="Gửi tin nhắn">
                <Send size={19} aria-hidden="true" />
              </button>
            </div>
          </form>
        </>
      )}
    </>
  );
}

function StaySummary({ stay }: { stay: Pick<AssistantRoom, 'checkInDate' | 'checkOutDate' | 'adults' | 'children'> }) {
  return (
    <div className="assistant-stay">
      <span><CalendarDays size={15} aria-hidden="true" />{displayStayDay(stay.checkInDate)} – {displayStayDay(stay.checkOutDate)}</span>
      <span><UsersRound size={15} aria-hidden="true" />{guestCount(stay.adults, stay.children)}</span>
    </div>
  );
}

function RoomSuggestion({ room, action, disabled, onPrepare }: {
  room: AssistantRoom;
  action?: AssistantAction;
  disabled: boolean;
  onPrepare: (action: AssistantAction) => void;
}) {
  const cover = resolveMediaUrl(room.coverImageUrl);
  return (
    <article className="assistant-room">
      {cover && <img src={cover} alt="" width={360} height={150} loading="lazy"
        onError={(event) => { event.currentTarget.hidden = true; }} />}
      <div className="assistant-room-body">
        <h3>{room.name}</h3>
        <StaySummary stay={room} />
        <div className="assistant-room-bottom">
          <div><strong>{formatCurrency(room.basePricePerNight)}</strong><small>Giá cơ bản / đêm</small></div>
          {action && <button type="button" disabled={disabled} onClick={() => onPrepare(action)}>
            {action.label || 'Tạo bản nháp'} <ChevronRight size={15} aria-hidden="true" />
          </button>}
        </div>
      </div>
    </article>
  );
}
