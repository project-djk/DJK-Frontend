import { toUnitScore } from '@/api/common/mapper'
import type {
  BadgeDto,
  KeywordDetailResponseDto,
  KeywordDto,
  KeywordSearchResponseDto,
  RankingPositionDto,
  RecommendedKeywordsResponseDto,
  RelatedKeywordDto,
  RelatedKeywordRankingDto,
  RelationGraphResponseDto,
  TopRelatedKeywordDto,
  TrendIndexResponseDto,
  TrendPointDto,
} from '@/api/keyword/dto'
import type {
  Badge,
  Keyword,
  KeywordDetail,
  KeywordSearchResult,
  RankingPosition,
  RelatedKeyword,
  RelatedKeywordRanking,
  RelationGraph,
  TopRelatedKeyword,
  TrendIndex,
  TrendPoint,
} from '@/models/keyword'

/** DTO → 모델 변환. API 계층에서만 사용해 DTO가 화면 계층까지 전달되지 않게 한다. */
export interface KeywordMapper {
  toKeyword(dto: KeywordDto): Keyword
  toBadge(dto: BadgeDto): Badge
  toTrendPoint(dto: TrendPointDto): TrendPoint
  toRankingPosition(dto: RankingPositionDto): RankingPosition
  toRelatedKeyword(dto: RelatedKeywordDto): RelatedKeyword
  toTopRelatedKeyword(dto: TopRelatedKeywordDto): TopRelatedKeyword
  toRelatedKeywordRanking(dto: RelatedKeywordRankingDto): RelatedKeywordRanking
  toRecommendedKeywords(dto: RecommendedKeywordsResponseDto): Keyword[]
  toKeywordSearchResult(dto: KeywordSearchResponseDto): KeywordSearchResult
  toKeywordDetail(dto: KeywordDetailResponseDto): KeywordDetail
  toTrendIndex(dto: TrendIndexResponseDto): TrendIndex
  toRelationGraph(dto: RelationGraphResponseDto): RelationGraph
}

export const keywordMapper: KeywordMapper = {
  toKeyword: (dto) => ({ id: dto.id, name: dto.name }),
  toBadge: (dto) => ({ badgeType: dto.badgeType, awardedAt: dto.awardedAt }),
  toTrendPoint: (dto) => ({ measuredAt: dto.measuredAt, trendScore: toUnitScore(dto.trendScore) }),
  toRankingPosition: (dto) => ({ rank: dto.rank, changeAmount: dto.changeAmount }),
  toRelatedKeyword: (dto) => ({
    keyword: keywordMapper.toKeyword(dto.keyword),
    relevanceScore: dto.relevanceScore,
  }),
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
    nodes: dto.nodes.map((node) => ({ id: node.keywordId, name: node.keywordName })),
    edges: dto.edges.map((edge) => ({
      sourceKeywordId: edge.source,
      targetKeywordId: edge.target,
      relevanceScore: toUnitScore(edge.relevanceScore),
    })),
  }),
}
