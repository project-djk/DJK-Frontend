import { categoryMapper } from '@/api/category/mapper'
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
    ...keywordMapper.toRelatedKeyword(dto),
    relevanceChange: dto.relevanceChange,
  }),
  toRelatedKeywordRanking: (dto) => ({
    ...keywordMapper.toRelatedKeyword(dto),
    changeAmount: dto.changeAmount,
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
    keyword: keywordMapper.toKeyword(dto.keyword),
    categories: dto.categories.map(categoryMapper.toCategory),
    trendRanking: dto.trendRanking && keywordMapper.toRankingPosition(dto.trendRanking),
    potentialRanking: dto.potentialRanking && keywordMapper.toRankingPosition(dto.potentialRanking),
    topRelatedKeyword: dto.topRelatedKeyword && keywordMapper.toTopRelatedKeyword(dto.topRelatedKeyword),
    badges: dto.badges.map(keywordMapper.toBadge),
    trendScore: dto.trendScore,
  }),
  toTrendIndex: (dto) => ({
    history: dto.history.map(keywordMapper.toTrendPoint),
    forecast: dto.forecast.map(keywordMapper.toTrendPoint),
  }),
  toRelationGraph: (dto) => ({
    nodes: dto.nodes.map(keywordMapper.toKeyword),
    edges: dto.edges.map((edge) => ({
      sourceKeywordId: edge.sourceKeywordId,
      targetKeywordId: edge.targetKeywordId,
      relevanceScore: edge.relevanceScore,
    })),
  }),
}
