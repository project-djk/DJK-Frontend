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

/** auth 엔드포인트 에러 코드 (가정, 백엔드 확정 시 수정). 화면은 ApiError.code와 비교해 메시지를 분기한다. */
export type AuthErrorCode =
  | 'INVALID_CREDENTIALS' // login 401
  | 'INVALID_REFRESH_TOKEN' // refresh 401
  | 'EMAIL_ALREADY_EXISTS' // send-verification-code, register 409
  | 'EMAIL_NOT_VERIFIED' // register 400
  | 'INVALID_VERIFICATION_CODE' // verify-code 400
  | 'VERIFICATION_CODE_EXPIRED' // verify-code 400
