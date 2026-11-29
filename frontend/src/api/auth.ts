import { api } from './client'

export type User = {
  id: number
  username: string | null
  email: string | null
  is_verified: boolean
}

export type RegisterResponse = { message: string; verification_url: string | null }
type LoginResponse = { access_token: string; token_type: string; user: User }
type MessageResponse = { message: string }

export async function registerUser(input: {
  username: string
  email: string
  password: string
  confirm_password: string
}) {
  const { data } = await api.post<RegisterResponse>('/auth/register', input)
  return data
}

export async function loginUser(email: string, password: string) {
  const { data } = await api.post<LoginResponse>('/auth/login', { email, password })
  return data
}

export async function verifyEmail(token: string) {
  const { data } = await api.get<MessageResponse>('/auth/verify-email', { params: { token } })
  return data
}

export async function resendVerification(email: string) {
  const { data } = await api.post<MessageResponse>('/auth/resend-verification', { email })
  return data
}

export async function getMe() {
  const { data } = await api.get<User>('/auth/me')
  return data
}

export async function deleteAccount() {
  await api.delete('/auth/me')
}
