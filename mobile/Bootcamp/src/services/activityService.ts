import api from '../api/api';
import { Activity, ActivityType, PaginatedActivities, Participant } from '../types';

interface GetActivitiesParams {
  page?: number;
  pageSize?: number;
  typeId?: string;
  orderBy?: string;
  order?: string;
}

export async function getActivities(params?: GetActivitiesParams): Promise<PaginatedActivities> {
  const { data } = await api.get<PaginatedActivities>('/activities', { params });
  return data;
}

export async function getTypes(): Promise<ActivityType[]> {
  const { data } = await api.get<ActivityType[]>('/activities/types');
  return data;
}

export async function getActivityParticipants(id: string): Promise<Participant[]> {
  const { data } = await api.get<Participant[]>(`/activities/${id}/participants`);
  return data;
}

export async function subscribeActivity(id: string): Promise<void> {
  await api.post(`/activities/${id}/subscribe`);
}

export async function unsubscribeActivity(id: string): Promise<void> {
  await api.delete(`/activities/${id}/unsubscribe`);
}

export async function approveParticipant(id: string, participantId: string, approved: boolean): Promise<void> {
  await api.put(`/activities/${id}/approve`, { participantId, approved });
}

export async function checkIn(id: string, confirmationCode: string): Promise<void> {
  await api.put(`/activities/${id}/check-in`, { confirmationCode });
}

export async function concludeActivity(id: string): Promise<void> {
  await api.put(`/activities/${id}/conclude`);
}

export async function deleteActivity(id: string): Promise<void> {
  await api.delete(`/activities/${id}/delete`);
}

export async function createActivity(formData: FormData): Promise<Activity> {
  const { data } = await api.post<Activity>('/activities/new', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function updateActivity(id: string, formData: FormData): Promise<Activity> {
  const { data } = await api.put<Activity>(`/activities/${id}/update`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function getCreatorActivities(params?: { page?: number; pageSize?: number }): Promise<PaginatedActivities> {
  const { data } = await api.get<PaginatedActivities>('/activities/user/creator', { params });
  return data;
}

export async function getCreatorActivitiesAll(): Promise<Activity[]> {
  const { data } = await api.get<Activity[]>('/activities/user/creator/all');
  return data;
}

export async function getParticipantActivities(params?: { page?: number; pageSize?: number }): Promise<PaginatedActivities> {
  const { data } = await api.get<PaginatedActivities>('/activities/user/participant', { params });
  return data;
}

export async function getParticipantActivitiesAll(): Promise<Activity[]> {
  const { data } = await api.get<Activity[]>('/activities/user/participant/all');
  return data;
}