import api from './api'
import type { ActivityType } from '@/types'

const activityService = {
  getTypes: async (): Promise<ActivityType[]> => {
    const res = await api.get<ActivityType[]>('/activities/types')
    return res.data
  }
}

export default activityService
