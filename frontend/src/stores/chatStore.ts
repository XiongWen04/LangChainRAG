import { create } from 'zustand';
import { chatApi, type Conversation, type Message, type Citation } from '../api/chat';

interface ChatState {
  conversations: Conversation[];
  currentConvId: string | null;
  messages: Message[];
  citations: Citation[];
  streaming: boolean;
  totalConv: number;

  loadConversations: () => Promise<void>;
  createConversation: (title?: string) => Promise<Conversation>;
  deleteConversation: (id: string) => Promise<void>;
  selectConversation: (id: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  appendStreamToken: (token: string) => void;
  setCitations: (citations: Citation[]) => void;
  setStreaming: (v: boolean) => void;
  generateTitle: (id: string, msg: string) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  currentConvId: null,
  messages: [],
  citations: [],
  streaming: false,
  totalConv: 0,

  loadConversations: async () => {
    const res = await chatApi.listConversations();
    set({ conversations: res.data.items, totalConv: res.data.total });
  },

  createConversation: async (title) => {
    const res = await chatApi.createConversation(title);
    set((s) => ({ conversations: [res.data, ...s.conversations], currentConvId: res.data.id, messages: [], citations: [] }));
    return res.data;
  },

  deleteConversation: async (id) => {
    await chatApi.deleteConversation(id);
    set((s) => {
      const convs = s.conversations.filter((c) => c.id !== id);
      const resetConv = s.currentConvId === id ? null : s.currentConvId;
      const resetMsgs = s.currentConvId === id ? [] : s.messages;
      return { conversations: convs, currentConvId: resetConv, messages: resetMsgs };
    });
  },

  selectConversation: async (id) => {
    set({ currentConvId: id, messages: [], citations: [] });
    const res = await chatApi.getMessages(id);
    set({ messages: res.data.items });
  },

  sendMessage: async (content) => {
    const { currentConvId, messages } = get();
    if (!currentConvId) return;

    // 添加用户消息到本地
    const userMsg: Message = {
      id: 'temp-' + Date.now(),
      conversation_id: currentConvId,
      role: 'user',
      content,
      citations: null,
      created_at: new Date().toISOString(),
    };
    set({ messages: [...messages, userMsg], streaming: true, citations: [] });

    // 流式请求
    const response = await chatApi.sendMessage(currentConvId, content);
    if (!response.body) return;

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullAnswer = '';

    const assistantMsg: Message = {
      id: 'temp-' + Date.now() + '-ai',
      conversation_id: currentConvId,
      role: 'assistant',
      content: '',
      citations: null,
      created_at: new Date().toISOString(),
    };
    set((s) => ({ messages: [...s.messages, assistantMsg] }));

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const text = decoder.decode(value, { stream: true });
      const lines = text.split('\n').filter((l) => l.startsWith('data: '));

      for (const line of lines) {
        try {
          const data = JSON.parse(line.replace('data: ', ''));
          if (data.type === 'token') {
            fullAnswer += data.content;
            set((s) => {
              const msgs = [...s.messages];
              const last = msgs[msgs.length - 1];
              if (last && last.role === 'assistant') {
                last.content = fullAnswer;
              }
              return { messages: msgs };
            });
          } else if (data.type === 'citations') {
            set({ citations: data.citations });
          }
        } catch {
          // 忽略解析错误
        }
      }
    }

    set({ streaming: false });
    // 刷新会话列表
    get().loadConversations();
  },

  appendStreamToken: (_token) => {
    // SSE 方式已在上方实现
  },

  setCitations: (citations) => set({ citations }),
  setStreaming: (v) => set({ streaming: v }),

  generateTitle: (id, msg) => {
    // 简单标题：取消息前 30 个字符
    const title = msg.length > 30 ? msg.slice(0, 30) + '...' : msg;
    set((s) => ({
      conversations: s.conversations.map((c) => (c.id === id ? { ...c, title } : c)),
    }));
  },

  reset: () => set({
    conversations: [],
    currentConvId: null,
    messages: [],
    citations: [],
    streaming: false,
    totalConv: 0,
  }),
}));
