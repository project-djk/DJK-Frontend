import type { ApiResponseDto } from '@/api/common/dto'

/**
 * HTTP Client가 던지는 유일한 에러 타입. 백엔드 에러 응답에 코드가 없어서 화면은 status로 분기한다 (예: 404 = 키워드 없음).
 * - 실패 응답: status = HTTP 상태, message/details = ApiResponseDto 값
 * - 네트워크 오류(서버 응답 없음): status = 0
 * 요청 취소(AbortSignal)는 변환하지 않고 그대로 던진다.
 */
export class ApiError extends Error {
  readonly status: number
  /** 파라미터 조합 오류(400)일 때 백엔드가 돌려준 값 (예: { trendMin: 90, trendMax: 50 }). 그 외에는 null */
  readonly details: unknown

  constructor(status: number, message: string, details: unknown = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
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
  /** '/api/v1' */
  baseUrl: string
  /** Authorization 헤더에 실을 access token (useAuthStore에서 조회) */
  getAccessToken(): string | null
  /** access token을 실은 요청이 401을 받았을 때 호출. true를 반환하면 원래 요청을 1회 재시도한다. */
  onUnauthorized(): Promise<boolean>
}

/**
 * fetch 래퍼. JSON 요청/응답, 쿠키 전송(credentials: 'include'), 2xx 외 응답의 ApiError 변환을 담당한다.
 * 성공 응답은 ApiResponseDto 래퍼를 벗긴 details를 반환한다. 본문이 없는 응답(204 등)은 undefined로 반환한다.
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

/** 본문이 ApiResponseDto가 아니면(프록시 오류 페이지 등) 상태 코드만 담은 메시지로 만든다. */
async function toApiError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as ApiResponseDto<unknown>
    return new ApiError(response.status, body.message, body.details)
  } catch {
    return new ApiError(response.status, `요청에 실패했습니다. (${response.status})`)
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
      throw new ApiError(0, '서버에 연결할 수 없습니다.')
    }

    if (response.status === 401 && accessToken && !retried && (await config.onUnauthorized())) {
      return request<T>(method, path, body, options, true)
    }
    if (!response.ok) throw await toApiError(response)

    const text = await response.text()
    return (text ? (JSON.parse(text) as ApiResponseDto<T>).details : undefined) as T
  }

  return {
    get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, undefined, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('POST', path, body, options),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>('PUT', path, body, options),
  }
}
