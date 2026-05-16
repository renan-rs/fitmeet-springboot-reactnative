import api from './api'
import type { Activity, ActivityType, PaginatedActivities } from '@/types'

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
  getCreatorActivities: async (params?: { page?: number; pageSize?: number }): Promise<PaginatedActivities> => {
    const res = await api.get<PaginatedActivities>('/activities/user/creator', { params })
    return res.data
  },

  getParticipantActivities: async (params?: { page?: number; pageSize?: number }): Promise<PaginatedActivities> => {
    const res = await api.get<PaginatedActivities>('/activities/user/participant', { params })
    return res.data
  }
}

export default activityService
