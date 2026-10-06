import type { KeywordDto, RankingPositionDto, TrendPointDto } from '@/api/keyword/dto'
import type { RankingType } from '@/models/ranking'

/** 랭킹 목록의 한 항목 (RANKING_SNAPSHOT 행 1개) */
export interface RankingItemDto extends RankingPositionDto {
  keyword: KeywordDto
  /** RANKING_SNAPSHOT.trend_score (0~1) */
  trendScore: number
  /** 최근 TREND_INDEX_HISTORY (스파크라인용) */
  recentTrend: TrendPointDto[]
}

/** GET /rankings/trend, /rankings/rising, /rankings/potential 공통 응답 (세 랭킹의 형태가 같다고 가정) */
export interface RankingResponseDto {
  /** RANKING_SNAPSHOT.ranking_type */
  rankingType: RankingType
  /** RANKING_SNAPSHOT.snapshot_at (ISO 8601) */
  snapshotAt: string
  /** 순위 오름차순 */
  items: RankingItemDto[]
}
