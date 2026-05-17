import api from './api'
import type { Activity, ActivityType, PaginatedActivities, Participant } from '@/types'

const activityService = {
  getTypes: async (): Promise<ActivityType[]> => {
    const res = await api.get<ActivityType[]>('/activities/types')
    return res.data
  },
  
  getActivities: async (params?: {
    page?: number
    pageSize?: number
    typeId?: string
    orderBy?: string
    order?: string
  }): Promise<PaginatedActivities> => {
    const res = await api.get<PaginatedActivities>('/activities', { params })
    return res.data
  },

  getAllActivities: async (params?: {
    typeId?: string
    orderBy?: string
    order?: string
  }): Promise<Activity[]> => {
    const res = await api.get<Activity[]>('/activities/all', { params })
    return res.data
  },

  getAllCreatorActivities: async (): Promise<Activity[]> => {
    const res = await api.get<Activity[]>('/activities/user/creator/all')
    return res.data
  },

  getAllParticipantActivities: async (): Promise<Activity[]> => {
    const res = await api.get<Activity[]>('/activities/user/participant/all')
    return res.data
  },

  getParticipants: async (id: string): Promise<Participant[]> => {
    const res = await api.get<Participant[]>(`/activities/${id}/participants`)
    return res.data
  },

  subscribe: async (id: string) => {
    const res = await api.post(`/activities/${id}/subscribe`)
    return res.data
  },

  unsubscribe: async (id: string) => {
    const res = await api.delete(`/activities/${id}/unsubscribe`)
    return res.data
  },

  checkIn: async (id: string, confirmationCode: string) => {
    const res = await api.put(`/activities/${id}/check-in`, { confirmationCode })
    return res.data
  },

  approve: async (id: string, participantId: string, approved: boolean) => {
    const res = await api.put(`/activities/${id}/approve`, { participantId, approved })
    return res.data
  },

  conclude: async (id: string) => {
    const res = await api.put(`/activities/${id}/conclude`)
    return res.data
  },

  create: async (formData: FormData): Promise<Activity> => {
    const res = await api.post<Activity>('/activities/new', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  update: async (id: string, formData: FormData): Promise<Activity> => {
    const res = await api.put<Activity>(`/activities/${id}/update`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  delete: async (id: string) => {
    const res = await api.delete(`/activities/${id}/delete`)
    return res.data
  },
}

export default activityService
