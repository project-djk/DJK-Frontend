import { httpClient } from '@/api/client'
import type {
  KeywordDetailResponseDto,
  KeywordRelationsResponseDto,
  KeywordSearchParamsDto,
  KeywordSearchResponseDto,
  RelationGraphParamsDto,
  RelationGraphResponseDto,
  TrendIndexResponseDto,
} from '@/api/keyword/dto'
import { keywordMapper } from '@/api/keyword/mapper'
import { keywordPlaceholder } from '@/api/keyword/placeholder'
import type {
  Badge,
  Keyword,
  KeywordDetail,
  KeywordSearchInput,
  KeywordSearchResult,
  RelatedKeywordRanking,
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
  getRelations(keywordId: number): Promise<RelatedKeywordRanking[]>
  /** GET /keywords/{keywordId}/relation-graph: 연관어 그래프 (노드/엣지) */
  getRelationGraph(keywordId: number, input?: RelationGraphInput): Promise<RelationGraph>
  /** GET /keywords/{keywordId}/badges: 활성 뱃지 목록 */
  getBadges(keywordId: number): Promise<Badge[]>
}

/** 검색·상세 경로만 구현. getRecommended, getBadges는 해당 화면 구현 시 추가해 KeywordApi 전체를 만족시킨다. */
export const keywordApi: Omit<KeywordApi, 'getRecommended' | 'getBadges'> = {
  search: async (input) => {
    const params: KeywordSearchParamsDto = { ...input }
    const dto = __USE_PLACEHOLDER__
      ? keywordPlaceholder.search()
      : await httpClient.get<KeywordSearchResponseDto>('/keywords/search', { params: { ...params } })
    return keywordMapper.toKeywordSearchResult(dto)
  },
  getDetail: async (keywordId) =>
    keywordMapper.toKeywordDetail(
      __USE_PLACEHOLDER__
        ? keywordPlaceholder.getDetail(keywordId)
        : await httpClient.get<KeywordDetailResponseDto>(`/keywords/${keywordId}`),
    ),
  getTrendIndex: async (keywordId) =>
    keywordMapper.toTrendIndex(
      __USE_PLACEHOLDER__
        ? keywordPlaceholder.getTrendIndex()
        : await httpClient.get<TrendIndexResponseDto>(`/keywords/${keywordId}/trend-index`),
    ),
  getRelations: async (keywordId) =>
    (__USE_PLACEHOLDER__
      ? keywordPlaceholder.getRelations(keywordId)
      : await httpClient.get<KeywordRelationsResponseDto>(`/keywords/${keywordId}/relations`)
    ).map(keywordMapper.toRelatedKeywordRanking),
  getRelationGraph: async (keywordId, input = {}) => {
    const params: RelationGraphParamsDto = { ...input }
    const dto = __USE_PLACEHOLDER__
      ? keywordPlaceholder.getRelationGraph(keywordId)
      : await httpClient.get<RelationGraphResponseDto>(`/keywords/${keywordId}/relation-graph`, {
          params: { ...params },
        })
    return keywordMapper.toRelationGraph(dto)
  },
}
