import type { ApiErrorResponseDto } from '@/api/common/dto'

/**
 * HTTP Client가 던지는 유일한 에러 타입. 화면은 code로 메시지를 분기한다.
 * - 실패 응답: status = HTTP 상태, code/message = ApiErrorResponseDto 값
 * - 네트워크 오류(서버 응답 없음): status = 0, code = 'NETWORK_ERROR'
 * 요청 취소(AbortSignal)는 변환하지 않고 그대로 던진다.
 */
export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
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

/** 배열 값은 같은 키를 반복한다 (예: categoryIds=1&categoryIds=2). */
function buildUrl(baseUrl: string, path: string, params: QueryParams = {}): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined) continue
    for (const item of Array.isArray(value) ? value : [value]) {
      search.append(key, String(item))
    }
  }
  const query = search.toString()
  return `${baseUrl}${path}${query ? `?${query}` : ''}`
}

async function toApiError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as ApiErrorResponseDto
    return new ApiError(response.status, body.code, body.message)
  } catch {
    return new ApiError(response.status, 'UNKNOWN_ERROR', `요청에 실패했습니다. (${response.status})`)
  }
}

export function createHttpClient(config: HttpClientConfig): HttpClient {
  async function request<T>(
    method: string,
    path: string,
    body: unknown,
    options: RequestOptions = {},
    retried = false,
  ): Promise<T> {
    const accessToken = config.getAccessToken()
    const headers: Record<string, string> = {}
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`

    let response: Response
    try {
      response = await fetch(buildUrl(config.baseUrl, path, options.params), {
        method,
        headers: { ...headers, ...options.headers },
        body: body === undefined ? undefined : JSON.stringify(body),
        credentials: 'include',
        signal: options.signal,
      })
    } catch (error) {
      if (options.signal?.aborted) throw error
      throw new ApiError(0, 'NETWORK_ERROR', '서버에 연결할 수 없습니다.')
    }

    if (response.status === 401 && accessToken && !retried && (await config.onUnauthorized())) {
      return request<T>(method, path, body, options, true)
    }
    if (!response.ok) throw await toApiError(response)

    const text = await response.text()
    return (text ? JSON.parse(text) : undefined) as T
  }

  return {
    get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, undefined, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('POST', path, body, options),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('PUT', path, body, options),
  }
}
