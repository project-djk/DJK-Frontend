/**
 * HTTP Client가 던지는 유일한 에러 타입. 화면은 code로 메시지를 분기한다.
 * - 실패 응답: status = HTTP 상태, code/message = ApiErrorResponseDto 값
 * - 네트워크 오류(서버 응답 없음): status = 0, code = 'NETWORK_ERROR'
 * 구현 시에는 instanceof로 판별할 수 있도록 class로 만든다.
 */
export interface ApiError extends Error {
  readonly status: number
  readonly code: string
}

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined | Array<string | number>
>

export interface RequestOptions {
  /** URL 쿼리 파라미터. null/undefined 값은 제외된다. */
  params?: QueryParams
  headers?: Record<string, string>
  /** TanStack Query의 요청 취소 신호 전달용 */
  signal?: AbortSignal
}

/**
 * HTTP Client 생성 설정.
 * 토큰 조회와 재발급을 외부에서 주입받아 HTTP Client ↔ auth 사이의 순환 import를 피한다.
 */
export interface HttpClientConfig {
  /** '/api/v1'. 개발 서버에서는 MSW 또는 Vite proxy가 받는다. */
  baseUrl: string
  /** Authorization 헤더에 실을 access token (useAuthStore에서 조회) */
  getAccessToken(): string | null
  /** access token을 실은 요청이 401을 받았을 때 호출. true를 반환하면 원래 요청을 1회 재시도한다. */
  onUnauthorized(): Promise<boolean>
}

/**
 * fetch 래퍼. JSON 요청/응답, 쿠키 전송(credentials: 'include'), 2xx 외 응답의 ApiError 변환을 담당한다.
 * 본문이 없는 응답(204 등)은 undefined로 반환한다.
 */
export interface HttpClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>
}
