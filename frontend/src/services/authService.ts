import api from './api'
import type { LoginRequest, LoginResponse, RegisterRequest } from '@/types'

const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await api.post<LoginResponse>('/auth/sign-in', data)
    return res.data
  },

  register: async (data: RegisterRequest): Promise<void> => {
    await api.post('/auth/register', data)
  },
}

export default authService
