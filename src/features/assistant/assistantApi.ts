import { API_ENDPOINTS, createIdempotentConfig, http } from '../../services';
import type { ApiResponse } from '../../types/api.types';
import type { AssistantChatResponse, AssistantClient, AssistantConversation, AssistantDraft, AssistantMessage } from './assistant.types';

const endpoints = API_ENDPOINTS.ASSISTANT;

function data<T>(response: ApiResponse<T>): T {
  if (!response?.success) throw new Error(response?.message || 'Trợ lý hiện chưa khả dụng. Vui lòng thử lại sau.');
  return response.data;
}

export const assistantApi: AssistantClient = {
  chat: (request) => http.post<AssistantChatResponse>(endpoints.CHAT, request, { timeout: 60_000 }).then(data),
  listConversations: (page, signal) =>
    http.get<AssistantConversation[]>(endpoints.CONVERSATIONS, { params: { page }, signal }).then(data),
  listMessages: (id, page) => http.get<AssistantMessage[]>(endpoints.MESSAGES(id), { params: { page } }).then(data),
  async deleteConversation(id) {
    data(await http.delete<void>(endpoints.CONVERSATION(id)));
  },
  createDraft: (request, idempotencyKey) =>
    http.post<AssistantDraft>(endpoints.BOOKING_DRAFTS, request, createIdempotentConfig(idempotencyKey)).then(data),
};

export function getAssistantDraft(id: string, signal?: AbortSignal): Promise<AssistantDraft> {
  return http.get<AssistantDraft>(endpoints.BOOKING_DRAFT(id), { signal }).then(data);
}
