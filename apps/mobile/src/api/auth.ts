import { apiClient } from './client';

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export async function login(username: string, password: string): Promise<LoginResponse> {
  const response = await apiClient.post<{ data: LoginResponse }>('/auth/login', {
    username,
    password,
  });
  return response.data.data;
}
