import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';
import { Roles } from '../../constants/roles';
import { useAuthStore } from '../../stores';
import { AssistantChat } from './AssistantChat';
import { assistantApi } from './assistantApi';
import { ASSISTANT_DEMO, assistantDemo } from './assistantDemo';
import './assistant.css';

export function GuestAssistant({ hidden }: { hidden: boolean }) {
  const location = useLocation();
  const [open, setOpen] = useState(() => new URLSearchParams(location.search).get('assistant') === 'open');
  const guestId = useAuthStore((state) =>
    state.isAuthenticated && state.user?.roles.includes(Roles.GUEST) ? state.user.id : undefined,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const dialogId = useId();
  const visible = open && !hidden;
  const scope = ASSISTANT_DEMO ? 'demo' : guestId;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (visible && !element.open) element.showModal();
    if (!visible && element.open) element.close();
  }, [visible]);

  function close() {
    setOpen(false);
  }

  return (
    <>
      {!hidden && (
        <button type="button" className="assistant-launcher" aria-haspopup="dialog" aria-controls={dialogId}
          aria-expanded={visible} onClick={() => setOpen(true)}>
          <MessageCircle size={22} aria-hidden="true" />
          <span>Trợ lý đặt phòng</span>
        </button>
      )}
      <dialog ref={dialog} id={dialogId} className="assistant-dialog" aria-labelledby={titleId}
        onCancel={(event) => { event.preventDefault(); close(); }}>
        <div className="assistant-shell">
          <header className="assistant-header">
            <span className="assistant-brand-icon"><MessageCircle size={22} aria-hidden="true" /></span>
            <div>
              <h2 id={titleId}>Trợ lý đặt phòng</h2>
              <p>{ASSISTANT_DEMO ? 'Đang dùng dữ liệu mẫu' : 'Resort'}</p>
            </div>
            <button type="button" className="assistant-icon" aria-label="Đóng trợ lý" onClick={close}>
              <X size={22} aria-hidden="true" />
            </button>
          </header>
          {scope ? (
            <AssistantChat
              key={scope}
              scope={scope}
              api={ASSISTANT_DEMO ? assistantDemo : assistantApi}
              demo={ASSISTANT_DEMO}
              visible={visible}
              onClose={close}
            />
          ) : (
            <section className="assistant-login">
              <span className="assistant-intro-icon"><MessageCircle size={26} aria-hidden="true" /></span>
              <h3>Đăng nhập để trò chuyện</h3>
              <p>Tài khoản khách lưu trú có thể hỏi về hạng phòng và tiếp tục đặt phòng ngay từ cuộc trò chuyện.</p>
              <Link className="ds-button ds-button--primary"
                to="/login?redirect=%2Frooms%3Fassistant%3Dopen" onClick={close}>
                Đăng nhập
              </Link>
            </section>
          )}
        </div>
      </dialog>
    </>
  );
}
