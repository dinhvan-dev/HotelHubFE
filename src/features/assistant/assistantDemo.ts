import { resortImages } from '../../constants/hospitality';
import type { ISODateString } from '../../types/api.types';
import { getTodayString } from '../../utils/formatDate';
import { nextStayDay, STANDARD_CHECK_IN_TIME, STANDARD_CHECK_OUT_TIME } from '../booking/stayDates';
import type { AssistantClient, AssistantConversation, AssistantMessage, AssistantRoom } from './assistant.types';

export const ASSISTANT_DEMO = import.meta.env.DEV && import.meta.env.VITE_ASSISTANT_DEMO === 'true';

const conversations = new Map<string, { summary: AssistantConversation; messages: AssistantMessage[] }>();
const recommendations = new Map<string, AssistantRoom>();
let messageId = 0;

export const assistantDemo: AssistantClient = {
  async chat({ conversationId, message }) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const id = conversationId ?? crypto.randomUUID();
    const now = new Date().toISOString();
    const previous = conversations.get(id);
    const checkingTimes = /giờ|mấy giờ/i.test(message);
    const checkInDate = nextStayDay(getTodayString()) as ISODateString;
    const checkOutDate = nextStayDay(checkInDate) as ISODateString;
    const room: AssistantRoom = {
      roomTypeId: 'demo-ocean-deluxe', name: 'Deluxe hướng biển', category: 'Deluxe', viewType: 'OCEAN',
      basePricePerNight: 1_690_000, maxOccupancy: 2, extraAdultsAllowed: 0, extraChildrenAllowed: 0,
      availableRoomsCount: 2, coverImageUrl: resortImages.room, amenities: ['Wi-Fi', 'Ban công'],
      checkInDate, checkOutDate, adults: 2, children: 0,
    };
    const reply = checkingTimes
      ? `Giờ nhận phòng tiêu chuẩn là ${STANDARD_CHECK_IN_TIME} và giờ trả phòng là ${STANDARD_CHECK_OUT_TIME}.`
      : 'Đây là một gợi ý mẫu cho 2 người lớn. Bạn có thể xem chi tiết giá và thử tạo bản nháp bên dưới.';
    conversations.set(id, {
      summary: { id, title: previous?.summary.title ?? message.slice(0, 100), updatedAt: now },
      messages: [
        ...(previous?.messages ?? []),
        { id: ++messageId, role: 'USER', content: message, createdAt: now },
        { id: ++messageId, role: 'ASSISTANT', content: reply, createdAt: now },
      ],
    });
    const payload = { roomTypeId: room.roomTypeId, checkInDate, checkOutDate, adults: room.adults, children: room.children };
    if (!checkingTimes) recommendations.set(room.roomTypeId, room);
    return {
      conversationId: id,
      message: reply,
      rooms: checkingTimes ? [] : [room],
      actions: checkingTimes ? [] : [{ type: 'PREPARE_BOOKING_DRAFT', label: 'Tạo bản nháp', payload }],
    };
  },
  async listConversations(page) {
    return [...conversations.values()].map(({ summary }) => summary)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(page * 20, (page + 1) * 20);
  },
  async listMessages(id, page) {
    const conversation = conversations.get(id);
    if (!conversation) throw new Error('Không tìm thấy cuộc trò chuyện.');
    return conversation.messages.toReversed().slice(page * 50, (page + 1) * 50);
  },
  async deleteConversation(id) {
    conversations.delete(id);
  },
  async createDraft(request) {
    const room = recommendations.get(request.roomTypeId);
    if (!room) throw new Error('Không tìm thấy phòng mẫu.');
    return {
      ...request,
      draftId: crypto.randomUUID(),
      roomTypeName: room.name,
      quantity: 1,
      basePricePerNight: room.basePricePerNight,
      estimatedBaseTotal: room.basePricePerNight,
      expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
      notice: 'Bản nháp minh họa từ dữ liệu mẫu.',
    };
  },
};
