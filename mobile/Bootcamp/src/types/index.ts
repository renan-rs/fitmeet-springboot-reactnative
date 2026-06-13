// ─── Auth ────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  cpf: string
  email: string
  password: string
}

export interface LoginResponse {
  token: string
}

// ─── User ─────────────────────────────────────────────────────────────────────

export interface Achievement {
  id?: string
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

export interface UserPreference {
  typeId: string
  typeName: string
  typeDescription: string
}

// ─── Activity ─────────────────────────────────────────────────────────────────

export type SubscriptionStatus = 'WAITING' | 'APPROVED' | 'REJECTED'

export interface ActivityType {
  id: string
  name: string
  description: string
  image: string
}

export interface Activity {
  id: string
  title: string
  description: string
  type: string
  confirmationCode: string
  participantCount: number
  image: string
  address: { latitude: number; longitude: number }
  scheduledDate: string
  createdAt: string
  completedAt: string
  deletedAt?: string
  creator: Pick<UserProfile, 'id' | 'name' | 'avatar'>
  userSubscriptionStatus: SubscriptionStatus | null
  private: boolean
}

export interface Participant {
  id: string
  userId: string
  name: string
  avatar: string
  subscriptionStatus: SubscriptionStatus
  confirmedAt: string | null
}

export interface PaginatedActivities {
  page: number
  pageSize: number
  totalActivities: number
  totalPages: number
  previous: number
  next: number
  activities: Activity[]
}
