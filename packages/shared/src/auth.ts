import type { User } from './user.js'

export interface TelegramLoginRequest {
  initData: string
}

export interface AuthResponse {
  token: string,
  user: User
}