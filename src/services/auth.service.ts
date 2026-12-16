import { http } from '@/lib/http/client';
import type { LoginInput } from '@/schemas/auth.schema';
import type { SessionUser } from '@/types/api.types';

export async function login(input: LoginInput) {
  const { data } = await http.post<{ user: SessionUser }>('/auth/login', input);
  return data.user;
}

export async function logout() {
  await http.post('/auth/logout');
}

export async function fetchSocketToken() {
  const { data } = await http.get<{ token: string }>('/auth/socket-token');
  return data.token;
}
