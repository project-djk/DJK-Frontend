import type { Keyword, KeywordSearchInput, KeywordSearchResult } from '@/models/keyword'

/** /api/v1/keywords/* 호출. 요청은 Input → DTO, 응답은 DTO → 모델로 변환해 DTO가 이 계층 밖으로 나가지 않게 한다. */
export interface KeywordApi {
  /** GET /keywords/recommended: 메인 추천 검색어 */
  getRecommended(): Promise<Keyword[]>
  /** GET /keywords/search: 상세 검색 */
  search(input: KeywordSearchInput): Promise<KeywordSearchResult>
}
