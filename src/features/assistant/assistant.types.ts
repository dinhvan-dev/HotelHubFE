import type { ISODateString, ISODateTimeString, MoneyAmount } from '../../types/api.types';

export interface AssistantChatRequest {
  message: string;
  conversationId?: string;
}

export interface AssistantDraftRequest {
  roomTypeId: string;
  checkInDate: ISODateString;
  checkOutDate: ISODateString;
  adults: number;
  children: number;
}

export interface AssistantDraft extends AssistantDraftRequest {
  draftId: string;
  roomTypeName: string;
  quantity: number;
  basePricePerNight: MoneyAmount;
  estimatedBaseTotal: MoneyAmount;
  estimatedDeposit?: MoneyAmount;
  bookingId?: string | null;
  expiresAt: ISODateTimeString;
  notice: string;
}

export interface AssistantRoom extends AssistantDraftRequest {
  name: string;
  category: string;
  viewType: string | null;
  basePricePerNight: MoneyAmount;
  maxOccupancy: number | null;
  extraAdultsAllowed: number | null;
  extraChildrenAllowed: number | null;
  availableRoomsCount: number;
  coverImageUrl: string | null;
  amenities: string[];
}

export interface AssistantAction {
  type: string;
  label: string;
  payload: AssistantDraftRequest;
}

export interface AssistantChatResponse {
  conversationId: string;
  message: string;
  rooms: AssistantRoom[];
  actions: AssistantAction[];
}

export interface AssistantConversation {
  id: string;
  title: string;
  updatedAt: ISODateTimeString;
}

export interface AssistantMessage {
  id: number;
  role: 'USER' | 'ASSISTANT';
  content: string;
  createdAt: ISODateTimeString;
}

export interface AssistantClient {
  chat(request: AssistantChatRequest): Promise<AssistantChatResponse>;
  listConversations(page: number, signal?: AbortSignal): Promise<AssistantConversation[]>;
  listMessages(id: string, page: number): Promise<AssistantMessage[]>;
  deleteConversation(id: string): Promise<void>;
  createDraft(request: AssistantDraftRequest, idempotencyKey?: string): Promise<AssistantDraft>;
}
