import type { UserDto } from '@/api/user/dto'

/** POST /auth/login 요청 */
export interface LoginRequestDto {
  email: string
  password: string
}

/** POST /auth/register 요청 */
export interface RegisterRequestDto {
  /** USERS.email (VARCHAR 255) */
  email: string
  password: string
  /** USERS.nickname (VARCHAR 30) */
  nickname: string
  /** USERS.is_onboarded */
  isOnboarded: boolean
}

/** POST /auth/send-verification-code 요청 */
export interface SendVerificationCodeRequestDto {
  email: string
}

/** POST /auth/verify-code 요청 */
export interface VerifyCodeRequestDto {
  email: string
  code: string
}

/**
 * POST /auth/login, /auth/register, /auth/refresh 응답.
 * refresh token은 httpOnly 쿠키로 전달된다고 가정해 body에 포함하지 않는다.
 */
export interface AuthResponseDto {
  accessToken: string
  user: UserDto
}
