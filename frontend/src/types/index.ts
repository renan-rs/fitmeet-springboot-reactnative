export interface RegisterRequest {
  name: string
  cpf: string
  email: string
  password: string
}

export type LoginRequest = Pick<RegisterRequest, 'email' | 'password'>

export interface LoginResponse {
  token: string
}

export interface Achievement {
  id: string
  name: string
  criterion: string
}

export interface UserProfile {
  id: string
  name: string
  email: string
  cpf: string
  avatar: string
  xp: number
  level: number
  achievements: Achievement[]
}

export interface ActivityType {
  id: string
  name: string
  description: string
  image: string
}

export interface AuthContextValue {
  token: string | null
  isAuthenticated: boolean
  login: (token: string) => void
  logout: () => void
}