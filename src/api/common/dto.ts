/**
 * 모든 응답(성공·실패)의 공통 래퍼 (백엔드 ApiResponse).
 * 성공이면 details가 응답 데이터이고, 실패면 보통 null이다 (파라미터 조합 오류는 보낸 값을 담는다).
 */
export interface ApiResponseDto<T> {
  isSuccess: boolean
  message: string
  details: T
}
