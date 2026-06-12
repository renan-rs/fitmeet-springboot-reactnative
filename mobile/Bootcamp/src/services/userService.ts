import api, { getHeadersMultipart } from '../api/api';
import { UserPreference, UserProfile } from '../types';

export async function getProfile(): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>('/user');
  return data;
}

export async function updateProfile(payload: { name?: string; email?: string; password?: string }): Promise<UserProfile> {
  const { data } = await api.put<UserProfile>('/user/update', payload);
  return data;
}

export async function updateAvatar(uri: string, type: string, fileName: string): Promise<string> {
  const formData = new FormData();
  formData.append('avatar', { uri, type, name: fileName } as any);
  const { data } = await api.put<{ avatar: string }>('/user/avatar', formData, {
    headers: getHeadersMultipart(),
  });
  return data.avatar;
}

export async function getPreferences(): Promise<UserPreference[]> {
  const { data } = await api.get<UserPreference[]>('/user/preferences');
  return data;
}

export async function definePreferences(typeIds: string[]): Promise<void> {
  await api.post('/user/preferences/define', typeIds);
}

export async function deactivateAccount(): Promise<void> {
  await api.delete('/user/deactivate');
}