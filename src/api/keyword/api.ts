import type {
  Badge,
  Keyword,
  KeywordDetail,
  KeywordSearchInput,
  KeywordSearchResult,
  RelatedKeyword,
  RelationGraph,
  RelationGraphInput,
  TrendIndex,
} from '@/models/keyword'

/** /api/v1/keywords/* 호출. 요청은 Input → DTO, 응답은 DTO → 모델로 변환해 DTO가 이 계층 밖으로 나가지 않게 한다. */
export interface KeywordApi {
  /** GET /keywords/recommended: 메인 추천 검색어 */
  getRecommended(): Promise<Keyword[]>
  /** GET /keywords/search: 상세 검색 */
  search(input: KeywordSearchInput): Promise<KeywordSearchResult>
  /** GET /keywords/{keywordId}: 키워드 상세 페이지 상단 영역 */
  getDetail(keywordId: number): Promise<KeywordDetail>
  /** GET /keywords/{keywordId}/trend-index: 트렌드 지수 그래프 (과거 시계열 + 예측치) */
  getTrendIndex(keywordId: number): Promise<TrendIndex>
  /** GET /keywords/{keywordId}/relations: 연관어 순위 리스트 (연관도 내림차순) */
  getRelations(keywordId: number): Promise<RelatedKeyword[]>
  /** GET /keywords/{keywordId}/relation-graph: 연관어 그래프 (노드/엣지) */
  getRelationGraph(keywordId: number, input?: RelationGraphInput): Promise<RelationGraph>
  /** GET /keywords/{keywordId}/badges: 활성 뱃지 목록 */
  getBadges(keywordId: number): Promise<Badge[]>
}
