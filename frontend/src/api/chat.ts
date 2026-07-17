import client from './client';

export interface Conversation {
  id: string;
  title: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: string;
  content: string;
  citations: string | null;
  created_at: string;
}

export interface Citation {
  id: string;
  content: string;
  doc_name: string;
  page: number | null;
  chunk_id: string;
}

export const chatApi = {
  listConversations: (params?: { skip?: number; limit?: number }) =>
    client.get<{ total: number; items: Conversation[] }>('/chat/conversations', { params }),

  createConversation: (title = '新对话') =>
    client.post<Conversation>('/chat/conversations', { title }),

  deleteConversation: (id: string) =>
    client.delete(`/chat/conversations/${id}`),

  getMessages: (convId: string, params?: { skip?: number; limit?: number }) =>
    client.get<{ total: number; items: Message[] }>(`/chat/conversations/${convId}/messages`, { params }),

  sendMessage: (convId: string, content: string): Promise<Response> =>
    fetch(`/api/chat/conversations/${convId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('access_token')}`,
      },
      body: JSON.stringify({ content }),
    }),
};
