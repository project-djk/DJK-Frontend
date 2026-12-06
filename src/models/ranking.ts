import type { BadgeType, Keyword, RankingPosition, TrendPoint } from '@/models/keyword'

/** RANKING_SNAPSHOT.ranking_type */
export type RankingType = 'TREND' | 'RISING' | 'POTENTIAL'

/** 랭킹 조회 조건 */
export interface RankingInput {
  /** 이 카테고리 키워드만 남긴다 (순위는 그대로) */
  categoryId?: number
  /** recentTrend 기간. 기본 30D */
  period?: '7D' | '30D' | '90D'
  /** 0부터 시작 */
  page?: number
  /** 1~100 */
  size?: number
}

/** 랭킹 목록의 한 항목 (rank, changeAmount는 RankingPosition과 같음) */
export interface RankingItem extends RankingPosition {
  keyword: Keyword
  /** 스냅샷 시점 트렌드 지수 0~1. POTENTIAL 랭킹에서는 Potential 점수 */
  trendScore: number
  /**
   * 직전 집계 대비 지수 변화량 (0~1). RISING 랭킹에만 있고 나머지는 null.
   * 백엔드 설명은 "지수/순위 변화량, 환산하지 않음"으로 의미가 확정되지 않았다 (실제 값은 0~100 지수 변화량)
   */
  scoreChange: number | null
  badges: BadgeType[]
  /** 최근 추이 (스파크라인용) */
  recentTrend: TrendPoint[]
}

/** 랭킹 최신 스냅샷의 한 페이지. items는 순위 오름차순 */
export interface Ranking {
  rankingType: RankingType
  /** 집계 시점 (KST, 오프셋 없음). 스냅샷이 없으면 null */
  snapshotAt: string | null
  page: number
  size: number
  totalElements: number
  items: RankingItem[]
}
