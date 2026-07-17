import { create } from 'zustand';
import { authApi, type UserInfo } from '../api/auth';

// 用于跨 store 重置，避免循环依赖
let _resetChat: (() => void) | null = null;
export function registerChatReset(fn: () => void) {
  _resetChat = fn;
}

interface AuthState {
  user: UserInfo | null;
  loading: boolean;
  initialized: boolean;

  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, email?: string) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  changePassword: (oldPwd: string, newPwd: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,

  login: async (username, password) => {
    // 切换账号时先清除旧数据
    _resetChat?.();
    const res = await authApi.login({ username, password });
    localStorage.setItem('access_token', res.data.access_token);
    localStorage.setItem('refresh_token', res.data.refresh_token);
    // 获取用户信息
    const userRes = await authApi.getMe();
    set({ user: userRes.data });
  },

  register: async (username, password, email) => {
    await authApi.register({ username, password, email });
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    _resetChat?.();
    set({ user: null });
  },

  fetchUser: async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      set({ initialized: true });
      return;
    }
    try {
      set({ loading: true });
      const res = await authApi.getMe();
      set({ user: res.data, loading: false, initialized: true });
    } catch {
      set({ user: null, loading: false, initialized: true });
    }
  },

  changePassword: async (oldPwd, newPwd) => {
    await authApi.changePassword(oldPwd, newPwd);
  },
}));
