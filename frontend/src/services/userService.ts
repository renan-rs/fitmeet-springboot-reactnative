import api from './api'
import type { UserProfile } from '@/types'

const userService = {
  getProfile: async (): Promise<UserProfile> => {
    const res = await api.get<UserProfile>('/user')
    return res.data
  },

  getPreferences: async (): Promise<Array<{ typeId: string; typeName: string; typeDescription: string }>> => {
    const res = await api.get('/user/preferences')
    return res.data
  },

  definePreferences: async (typeIds: string[]): Promise<void> => {
    await api.post('/user/preferences/define', typeIds)
  },

  updateProfile: async (data: { name?: string; email?: string; password?: string }): Promise<UserProfile> => {
    const res = await api.put<UserProfile>('/user/update', data)
    return res.data
  },

  updateAvatar: async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('avatar', file)
    const res = await api.put<{ avatar: string }>('/user/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data.avatar
  },

  deactivate: async (): Promise<void> => {
    await api.delete('/user/deactivate')
  },
}

export default userService
