import api from '../api/api';
import { UserProfile } from '../types';

export async function getProfile(): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>('/user');
  return data;
}