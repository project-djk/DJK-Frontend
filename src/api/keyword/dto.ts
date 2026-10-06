/** 키워드 기본 정보 (KEYWORD 테이블 기준). 다른 응답에 중첩되는 공통 객체 */
export interface KeywordDto {
  /** KEYWORD.id (BIGINT) */
  id: number
  /** KEYWORD.name (VARCHAR 100) */
  name: string
}

/** GET /keywords/recommended 응답. TREND 최신 스냅샷 TOP N(DB 문서 기준 10), 순위 순 */
export type RecommendedKeywordsResponseDto = KeywordDto[]
