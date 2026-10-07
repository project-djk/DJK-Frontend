import type { AuthResponseDto } from '@/api/auth/dto'

/**
 * 백엔드 연결 전 화면 구조 미리보기용 예시 응답 (__USE_PLACEHOLDER__일 때만 사용).
 * AuthApi와 같은 이름의 함수가 응답 DTO를 돌려준다.
 */
export const authPlaceholder = {
  /** 앱 시작 시 세션 복구 결과. 헤더 유저 정보를 미리 보기 위한 예시 사용자 */
  refresh: (): AuthResponseDto => ({
    accessToken: 'placeholder-access-token',
    user: { id: 1, email: 'user@djk.dev', nickname: '이동훈', isOnboarded: true },
  }),
}
