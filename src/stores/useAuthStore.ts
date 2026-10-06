import { create } from 'zustand'
import type { AuthSession } from '@/models/auth'
import type { User } from '@/models/user'

/** pending: 앱 시작 직후 세션 복구 중, authenticated: 로그인 상태, guest: 비로그인 */
export type AuthStatus = 'pending' | 'authenticated' | 'guest'

/** 전역 인증 상태. access token은 보안상 저장(persist)하지 않고 메모리에만 둔다. */
export interface AuthState {
  status: AuthStatus
  accessToken: string | null
  user: User | null
  setSession(session: AuthSession): void
  clearSession(): void
}

export const useAuthStore = create<AuthState>()((set) => ({
  status: 'pending',
  accessToken: null,
  user: null,
  setSession: ({ accessToken, user }) => set({ status: 'authenticated', accessToken, user }),
  clearSession: () => set({ status: 'guest', accessToken: null, user: null }),
}))
