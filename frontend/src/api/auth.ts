import client from './client';

export interface LoginData {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  password: string;
  email?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface UserInfo {
  id: string;
  username: string;
  email: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
}

export const authApi = {
  login: (data: LoginData) =>
    client.post<TokenResponse>('/auth/login', data),

  register: (data: RegisterData) =>
    client.post('/auth/register', data),

  refresh: (refreshToken: string) =>
    client.post<TokenResponse>('/auth/refresh', { refresh_token: refreshToken }),

  changePassword: (oldPassword: string, newPassword: string) =>
    client.post('/auth/change-password', { old_password: oldPassword, new_password: newPassword }),

  getMe: () => client.get<UserInfo>('/users/me'),
};
