import type {
  BadgeDto,
  KeywordDetailResponseDto,
  KeywordDto,
  KeywordSearchResponseDto,
  RankingPositionDto,
  RelatedKeywordDto,
  RelationGraphResponseDto,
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
  RelationGraph,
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
  toKeywordSearchResult(dto: KeywordSearchResponseDto): KeywordSearchResult
  toKeywordDetail(dto: KeywordDetailResponseDto): KeywordDetail
  toTrendIndex(dto: TrendIndexResponseDto): TrendIndex
  toRelationGraph(dto: RelationGraphResponseDto): RelationGraph
}

/** 랭킹 경로에 필요한 변환만 구현. 나머지는 각 엔드포인트 구현 시 추가해 KeywordMapper 전체를 만족시킨다. */
export const keywordMapper: Pick<KeywordMapper, 'toKeyword' | 'toTrendPoint' | 'toRankingPosition'> = {
  toKeyword: (dto) => ({ id: dto.id, name: dto.name }),
  toTrendPoint: (dto) => ({ measuredAt: dto.measuredAt, trendScore: dto.trendScore }),
  toRankingPosition: (dto) => ({ rank: dto.rank, changeAmount: dto.changeAmount }),
}
