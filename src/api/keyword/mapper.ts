import { toUnitScore } from '@/api/common/mapper'
import type {
  KeywordDetailResponseDto,
  KeywordSearchResponseDto,
  RecommendedKeywordsResponseDto,
  RelatedKeywordRankingDto,
  RelationGraphResponseDto,
  TopRelatedKeywordDto,
  TrendIndexResponseDto,
  TrendPointDto,
} from '@/api/keyword/dto'
import type {
  Keyword,
  KeywordDetail,
  KeywordSearchResult,
  RelatedKeywordRanking,
  RelationGraph,
  TopRelatedKeyword,
  TrendIndex,
  TrendPoint,
} from '@/models/keyword'

/** DTO → 모델 변환. API 계층에서만 사용해 DTO가 화면 계층까지 전달되지 않게 한다. */
export interface KeywordMapper {
  toTrendPoint(dto: TrendPointDto): TrendPoint
  toTopRelatedKeyword(dto: TopRelatedKeywordDto): TopRelatedKeyword
  toRelatedKeywordRanking(dto: RelatedKeywordRankingDto): RelatedKeywordRanking
  toRecommendedKeywords(dto: RecommendedKeywordsResponseDto): Keyword[]
  toKeywordSearchResult(dto: KeywordSearchResponseDto): KeywordSearchResult
  toKeywordDetail(dto: KeywordDetailResponseDto): KeywordDetail
  toTrendIndex(dto: TrendIndexResponseDto): TrendIndex
  toRelationGraph(dto: RelationGraphResponseDto): RelationGraph
}

export const keywordMapper: KeywordMapper = {
  toTrendPoint: (dto) => ({ measuredAt: dto.measuredAt, trendScore: toUnitScore(dto.trendScore) }),
  toTopRelatedKeyword: (dto) => ({
    name: dto.keywordName,
    relevanceScore: toUnitScore(dto.relevanceScore),
  }),
  toRelatedKeywordRanking: (dto) => ({
    keyword: { id: dto.relatedKeywordId, name: dto.relatedKeywordName },
    relevanceScore: toUnitScore(dto.relevanceScore),
  }),
  toRecommendedKeywords: (dto) =>
    dto.keywords.map((keyword) => ({ id: keyword.keywordId, name: keyword.keywordName })),
  toKeywordSearchResult: (dto) => ({
    snapshotAt: dto.snapshotAt,
    prevDate: dto.prevDate,
    nextDate: dto.nextDate,
    items: dto.items.map((item) => ({
      keyword: { id: item.keywordId, name: item.keywordName },
      trendRanking: item.trend && { rank: item.trend.rankPosition, changeAmount: item.trend.rankChange },
      potentialRanking: item.potential && {
        rank: item.potential.rankPosition,
        changeAmount: item.potential.rankChange,
      },
      badges: item.badges,
      relatedKeywords: item.relatedKeywords,
      recentTrend: item.trendLine.map(keywordMapper.toTrendPoint),
    })),
    page: dto.page,
    size: dto.size,
    totalCount: dto.totalElements,
  }),
  toKeywordDetail: (dto) => ({
    keyword: { id: dto.keywordId, name: dto.keywordName },
    categories: dto.categories,
    trendRanking: dto.trend && { rank: dto.trend.rankPosition, changeAmount: dto.trend.rankChange },
    potentialRanking: dto.potential && {
      rank: dto.potential.rankPosition,
      changeAmount: dto.potential.rankChange,
    },
    topRelatedKeyword: dto.topRelation && keywordMapper.toTopRelatedKeyword(dto.topRelation),
    badges: dto.badges,
    searchScore: dto.searchScore === null ? null : toUnitScore(dto.searchScore),
    searchScoreChange: dto.searchScoreChange === null ? null : toUnitScore(dto.searchScoreChange),
  }),
  toTrendIndex: (dto) => ({
    history: dto.history.map(keywordMapper.toTrendPoint),
    forecast: dto.forecast.map(keywordMapper.toTrendPoint),
  }),
  toRelationGraph: (dto) => ({
    nodes: dto.nodes.map((node) => ({ id: node.keywordId, name: node.keywordName, depth: node.depth })),
    edges: dto.edges.map((edge) => ({
      sourceKeywordId: edge.source,
      targetKeywordId: edge.target,
      relevanceScore: toUnitScore(edge.relevanceScore),
    })),
  }),
}
