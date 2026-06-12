import api, { getHeaders } from '../api/api';
import { LoginRequest, LoginResponse, RegisterRequest } from '../types';

export async function signIn(email: string, password: string): Promise<LoginResponse> {
  const payload: LoginRequest = { email, password };
  const { data } = await api.post<LoginResponse>('/auth/sign-in', payload, { headers: getHeaders() });
  return data;
}

export async function signUp(name: string, cpf: string, email: string, password: string): Promise<void> {
  const payload: RegisterRequest = { name, cpf, email, password };
  await api.post('/auth/register', payload, { headers: getHeaders() });
}
