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
  getAllCreatorActivities: async (): Promise<Activity[]> => {
    const res = await api.get<Activity[]>('/activities/user/creator/all')
    return res.data
  },
  getAllParticipantActivities: async (): Promise<Activity[]> => {
    const res = await api.get<Activity[]>('/activities/user/participant/all')
    return res.data
  },
}

export default activityService
