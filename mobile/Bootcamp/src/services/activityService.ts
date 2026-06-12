import api from '../api/api';
import { ActivityType, PaginatedActivities } from '../types';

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

export async function getCreatorActivities(params?: { page?: number; pageSize?: number }): Promise<PaginatedActivities> {
  const { data } = await api.get<PaginatedActivities>('/activities/user/creator', { params });
  return data;
}

export async function getParticipantActivities(params?: { page?: number; pageSize?: number }): Promise<PaginatedActivities> {
  const { data } = await api.get<PaginatedActivities>('/activities/user/participant', { params });
  return data;
}