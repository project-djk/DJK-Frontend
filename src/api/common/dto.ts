/** 실패 응답(2xx 외)의 공통 body (가정, 백엔드 확정 시 수정) */
export interface ApiErrorResponseDto {
  code: string
  message: string
}
