import type { RankingPositionDto } from '@/api/keyword/dto'
import type { RankingType } from '@/models/ranking'

/** RANKING_SNAPSHOT 행 (rank = rank_position) */
export interface MockRankingSnapshot extends RankingPositionDto {
  rankingType: RankingType
  keywordId: number
  /** 0~1 */
  trendScore: number
  /** ISO 8601 */
  snapshotAt: string
}

/**
 * ranking MSW 핸들러가 사용하는 고정 데이터 (읽기 전용).
 * keyword 핸들러도 trendRanking/potentialRanking을 채울 때 사용한다.
 */
export interface MockRankingDb {
  readonly snapshots: readonly MockRankingSnapshot[]
}
