import type { Keyword, RankingPosition, TrendPoint } from '@/models/keyword'

/** RANKING_SNAPSHOT.ranking_type */
export type RankingType = 'TREND' | 'RISING' | 'POTENTIAL'

/** 랭킹 목록의 한 항목 (rank, changeAmount는 RankingPosition과 같음) */
export interface RankingItem extends RankingPosition {
  keyword: Keyword
  /** 스냅샷 시점 트렌드 지수 0~1 */
  trendScore: number
  /** 최근 추이 (스파크라인용) */
  recentTrend: TrendPoint[]
}

/** 랭킹 최신 스냅샷. items는 순위 오름차순 */
export interface Ranking {
  rankingType: RankingType
  /** 집계 시점 (ISO 8601) */
  snapshotAt: string
  items: RankingItem[]
}
