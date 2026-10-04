/**
 * 백엔드 응답의 사용자 객체 (docs/DB-Schema.md의 USERS 테이블 기준, JSON 필드는 camelCase 가정).
 * password, last_login_at, created_at, modified_at은 화면에서 쓰지 않아 제외.
 */
export interface UserDto {
  /** USERS.id (BIGINT) */
  id: number
  /** USERS.email (VARCHAR 255) */
  email: string
  /** USERS.nickname (VARCHAR 30) */
  nickname: string
  /** USERS.is_onboarded */
  isOnboarded: boolean
}
