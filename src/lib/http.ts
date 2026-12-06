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
  /** TanStack Query의 요청 취소 신호 전달용 */
  signal?: AbortSignal
}

/** HTTP Client 생성 설정 */
export interface HttpClientConfig {
  /** '/api/v1' */
  baseUrl: string
}

/**
 * fetch 래퍼. 2xx 외 응답의 ApiError 변환을 담당한다. 백엔드 API가 모두 GET이라 get만 둔다.
 * 성공 응답은 ApiResponseDto 래퍼를 벗긴 details를 반환한다.
 */
export interface HttpClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>
}

/** 배열 값은 같은 키를 반복한다 (예: badgeType=RISING&badgeType=STEADY). */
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

/**
 * 본문이 ApiResponseDto가 아니면 상태 코드만 담은 메시지로 만든다.
 * 예: 없는 경로의 Spring 기본 404 { timestamp, status, error, path }, 프록시 오류 페이지
 */
async function toApiError(response: Response): Promise<ApiError> {
  const fallback = `요청에 실패했습니다. (${response.status})`
  try {
    const body = (await response.json()) as Partial<ApiResponseDto<unknown>>
    return typeof body.message === 'string'
      ? new ApiError(response.status, body.message, body.details ?? null)
      : new ApiError(response.status, fallback)
  } catch {
    return new ApiError(response.status, fallback)
  }
}

export function createHttpClient(config: HttpClientConfig): HttpClient {
  return {
    get: async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
      let response: Response
      try {
        response = await fetch(buildUrl(config.baseUrl, path, options.params), {
          signal: options.signal,
        })
      } catch (error) {
        if (options.signal?.aborted) throw error
        throw new ApiError(0, '서버에 연결할 수 없습니다.')
      }
      if (!response.ok) throw await toApiError(response)
      return ((await response.json()) as ApiResponseDto<T>).details
    },
  }
}
