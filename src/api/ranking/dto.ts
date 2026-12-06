import type { TrendPointDto } from '@/api/keyword/dto'
import type { BadgeType } from '@/models/keyword'
import type { RankingType } from '@/models/ranking'

/** GET /rankings/* 쿼리 파라미터 */
export interface RankingParamsDto {
  categoryId?: number
  /** trendLine 기간. 기본 30D */
  period?: '7D' | '30D' | '90D'
  page?: number
  size?: number
}

/** 랭킹 목록의 한 항목 */
export interface RankingItemDto {
  /** 전체 랭킹에서의 순위 (categoryId로 걸러도 그대로) */
  rankPosition: number
  /** 직전 스냅샷 순위 - 현재 순위. 양수가 상승. 직전 스냅샷에 없었으면 null */
  rankChange: number | null
  /** RISING 응답에만 있다. 지수 변화량 (0~100, 백엔드 설명은 "지수/순위 변화량, 환산하지 않음"). 값이 없으면 null */
  changeAmount?: number | null
  keywordId: number
  keywordName: string
  /** 트렌드 지수 (0~100). POTENTIAL 랭킹에서는 Potential 점수 */
  trendScore: number
  badges: BadgeType[]
  /** snapshotAt 기준 과거 period 동안의 트렌드 지수 (측정 시각 순) */
  trendLine: TrendPointDto[]
}

/** GET /rankings/trend, /rankings/rising, /rankings/potential 공통 응답 */
export interface RankingResponseDto {
  rankingType: RankingType
  /** KST, 오프셋 없음. 스냅샷이 없으면 null */
  snapshotAt: string | null
  page: number
  size: number
  totalElements: number
  /** 순위 순. 없으면 빈 배열 */
  items: RankingItemDto[]
}
