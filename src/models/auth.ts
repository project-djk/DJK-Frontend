import type { User } from '@/models/user'

/** 로그인 세션. login, register(가입 후 자동 로그인), refresh의 결과 */
export interface AuthSession {
  accessToken: string
  user: User
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  email: string
  password: string
  /** 1~30자 */
  nickname: string
  /** 가입 전에 진행한 튜토리얼 완료 여부 (프론트에서 기억해 둔 값) */
  isOnboarded: boolean
}

export interface SendVerificationCodeInput {
  email: string
}

export interface VerifyCodeInput {
  email: string
  code: string
}
