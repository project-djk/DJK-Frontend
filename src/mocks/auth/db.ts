import type { UserDto } from '@/api/user/dto'

/** USERS 행을 흉내 낸 목 사용자 */
export interface MockUser extends UserDto {
  password: string
}

/** 이메일별 인증번호 발급 상태 */
export interface MockVerification {
  code: string
  /** epoch ms */
  expiresAt: number
  verified: boolean
}

/**
 * auth MSW 핸들러가 사용하는 가짜 DB. 새로고침해도 유지되도록 localStorage에 저장한다.
 * 초기 데이터: 테스트 계정 2개 (튜토리얼 완료 / 미완료)
 */
export interface MockAuthDb {
  findUserByEmail(email: string): MockUser | undefined
  findUserById(id: number): MockUser | undefined
  createUser(user: Omit<MockUser, 'id'>): MockUser
  /** refresh token 쿠키 대신 현재 로그인한 사용자 ID를 기억한다. null이면 로그아웃 상태 */
  getSessionUserId(): number | null
  setSessionUserId(id: number | null): void
  /** login, register, refresh 핸들러가 응답에 담을 access token 발급 (만료 시각 포함) */
  issueAccessToken(userId: number): string
  /** 로그인 필요 핸들러가 Authorization 헤더의 토큰을 검증한다. 만료됐거나 잘못된 토큰이면 null */
  verifyAccessToken(token: string): number | null
  saveVerificationCode(email: string, code: string, expiresAt: number): void
  getVerification(email: string): MockVerification | undefined
  markVerified(email: string): void
}
