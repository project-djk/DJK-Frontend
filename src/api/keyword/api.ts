import { httpClient } from '@/api/client'
import type {
  KeywordDetailResponseDto,
  KeywordRelationsParamsDto,
  KeywordRelationsResponseDto,
  KeywordSearchParamsDto,
  KeywordSearchResponseDto,
  RecommendedKeywordsParamsDto,
  RecommendedKeywordsResponseDto,
  RelationGraphParamsDto,
  RelationGraphResponseDto,
  TrendIndexParamsDto,
  TrendIndexResponseDto,
} from '@/api/keyword/dto'
import { keywordMapper } from '@/api/keyword/mapper'
import type {
  Badge,
  Keyword,
  KeywordDetail,
  KeywordSearchInput,
  KeywordSearchResult,
  RelatedKeywordRanking,
  RelatedKeywordRankingInput,
  RelationGraph,
  RelationGraphInput,
  TrendIndex,
} from '@/models/keyword'

/** /api/v1/keywords/* 호출. 요청은 Input → DTO, 응답은 DTO → 모델로 변환해 DTO가 이 계층 밖으로 나가지 않게 한다. */
export interface KeywordApi {
  /** GET /keywords/recommended: 메인 추천 검색어 (TREND 최신 스냅샷 1위부터 limit개) */
  getRecommended(limit?: number): Promise<Keyword[]>
  /** GET /keywords/search: 상세 검색 */
  search(input: KeywordSearchInput): Promise<KeywordSearchResult>
  /** GET /keywords/{keywordId}: 키워드 상세 페이지 상단 영역 */
  getDetail(keywordId: number): Promise<KeywordDetail>
  /** GET /keywords/{keywordId}/trend-index: 트렌드 지수 그래프 (과거 시계열 + 예측치) */
  getTrendIndex(keywordId: number): Promise<TrendIndex>
  /** GET /keywords/{keywordId}/relations: 연관어 순위 리스트 (연관도 내림차순) */
  getRelations(keywordId: number, input?: RelatedKeywordRankingInput): Promise<RelatedKeywordRanking[]>
  /** GET /keywords/{keywordId}/relation-graph: 연관어 그래프 (노드/엣지) */
  getRelationGraph(keywordId: number, input?: RelationGraphInput): Promise<RelationGraph>
  /** GET /keywords/{keywordId}/badges: 활성 뱃지 목록 */
  getBadges(keywordId: number): Promise<Badge[]>
}

/** getBadges는 쓰는 화면이 없어 구현하지 않는다. */
export const keywordApi: Omit<KeywordApi, 'getBadges'> = {
  getRecommended: async (limit) => {
    const params: RecommendedKeywordsParamsDto = { limit }
    return keywordMapper.toRecommendedKeywords(
      await httpClient.get<RecommendedKeywordsResponseDto>('/keywords/recommended', {
        params: { ...params },
      }),
    )
  },
  /** 표 머리가 "추이 · 최근 30일"이라 period는 30D로 고정한다 (백엔드 기본 7D). */
  search: async ({ query, badgeTypes, sort, page, size }) => {
    const params: KeywordSearchParamsDto = {
      q: query,
      badgeType: badgeTypes,
      period: '30D',
      sort,
      page,
      size,
    }
    return keywordMapper.toKeywordSearchResult(
      await httpClient.get<KeywordSearchResponseDto>('/keywords/search', { params: { ...params } }),
    )
  },
  getDetail: async (keywordId) =>
    keywordMapper.toKeywordDetail(
      await httpClient.get<KeywordDetailResponseDto>(`/keywords/${keywordId}`),
    ),
  getTrendIndex: async (keywordId) => {
    // 화면 카드가 "최근 30일"을 표시한다
    const params: TrendIndexParamsDto = { period: '30D' }
    return keywordMapper.toTrendIndex(
      await httpClient.get<TrendIndexResponseDto>(`/keywords/${keywordId}/trend-index`, {
        params: { ...params },
      }),
    )
  },
  getRelations: async (keywordId, input = {}) => {
    const params: KeywordRelationsParamsDto = { ...input }
    const dto = await httpClient.get<KeywordRelationsResponseDto>(`/keywords/${keywordId}/relations`, {
      params: { ...params },
    })
    return dto.relations.map(keywordMapper.toRelatedKeywordRanking)
  },
  getRelationGraph: async (keywordId, input = {}) => {
    const params: RelationGraphParamsDto = { ...input }
    return keywordMapper.toRelationGraph(
      await httpClient.get<RelationGraphResponseDto>(`/keywords/${keywordId}/relation-graph`, {
        params: { ...params },
      }),
    )
  },
}
