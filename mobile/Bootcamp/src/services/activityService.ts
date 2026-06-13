import api from '../api/api';
import { Activity, ActivityType, PaginatedActivities } from '../types';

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