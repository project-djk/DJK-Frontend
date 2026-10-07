import type { Category } from '@/models/category'

/** keyword 엔드포인트 에러 코드 (가정, 백엔드 확정 시 수정). 화면은 ApiError.code와 비교해 분기한다. */
export type KeywordErrorCode = 'KEYWORD_NOT_FOUND' // /keywords/{keywordId}/* 404

/** 키워드 기본 정보. 다른 모델에 중첩되는 공통 객체 */
export interface Keyword {
  id: number
  name: string
}

/** 뱃지 종류. 아이콘은 종류별로 통일한다. */
export type BadgeKind = 'TOP100' | 'NEW' | 'REENTER' | 'RISING' | 'STEADY'

/** 뱃지를 부여한 랭킹. 색으로 구분한다. */
export type BadgeRankingType = 'TREND' | 'POTENTIAL'

/** 뱃지 타입 = 랭킹 + 종류 (예: TREND_RISING), 10종. DB 문서의 ENUM 제안(6종)에서 확장했으므로 백엔드 확인 필요 */
export type BadgeType = `${BadgeRankingType}_${BadgeKind}`

export interface Badge {
  badgeType: BadgeType
  /** ISO 8601 */
  awardedAt: string
}

/** 트렌드 지수 시계열의 한 점 (스파크라인, 트렌드 지수 그래프 공용) */
export interface TrendPoint {
  /** ISO 8601 */
  measuredAt: string
  /** 0~1 */
  trendScore: number
}

/** 랭킹 안에서의 위치 */
export interface RankingPosition {
  rank: number
  /** 직전 스냅샷 대비 순위 변화량. 신규 진입이면 null */
  changeAmount: number | null
}

export interface RelatedKeyword {
  keyword: Keyword
  /** 연관도 0~1 */
  relevanceScore: number
}

/** 키워드 상세의 대표 연관어 (연관도 1위) */
export interface TopRelatedKeyword extends RelatedKeyword {
  /** 최근 30일 대비 연관도 변화량 (0~1 스케일). 비교할 값이 없으면 null */
  relevanceChange: number | null
}

/** 연관어 순위 목록의 한 항목. 배열 순서가 순위다. */
export interface RelatedKeywordRanking extends RelatedKeyword {
  /** 최근 30일 대비 연관어 순위 변화량. 양수 = 상승, 신규 진입이면 null */
  changeAmount: number | null
}

/** 키워드 상세 페이지 상단 영역 */
export interface KeywordDetail {
  keyword: Keyword
  /** 키워드가 속한 카테고리 (KEYWORD_CATEGORY) */
  categories: Category[]
  /** 순위권 밖이면 null */
  trendRanking: RankingPosition | null
  potentialRanking: RankingPosition | null
  /** 연관어가 없으면 null */
  topRelatedKeyword: TopRelatedKeyword | null
  badges: Badge[]
  /** 검색 지수: 최신 트렌드 지수로 가정 (0~1) */
  trendScore: number
}

/** 트렌드 지수 그래프. 둘 다 시간 오름차순 */
export interface TrendIndex {
  history: TrendPoint[]
  /** 예측치. measuredAt은 예측 대상 시점 */
  forecast: TrendPoint[]
}

export interface RelationGraphInput {
  /** 최대 연관어 개수 N */
  limit?: number
}

export interface RelationGraphEdge {
  sourceKeywordId: number
  targetKeywordId: number
  /** 연관도 0~1 */
  relevanceScore: number
}

/** 연관어 그래프. nodes에는 기준 키워드도 포함된다. */
export interface RelationGraph {
  nodes: Keyword[]
  edges: RelationGraphEdge[]
}

/** 정렬 기준. 해당 랭킹의 순위 오름차순이며 순위권 밖(null)은 뒤로 간다. */
export type KeywordSearchSort = 'TREND_RANK' | 'POTENTIAL_RANK'

export interface KeywordSearchInput {
  /** 키워드/연관어 일치 검색어 */
  query?: string
  categoryIds?: number[]
  badgeTypes?: BadgeType[]
  /** 트렌드 지수 범위 (0~1) */
  minTrendScore?: number
  maxTrendScore?: number
  /** 기간 (YYYY-MM-DD) */
  startDate?: string
  endDate?: string
  sort?: KeywordSearchSort
  /** 0부터 시작 */
  page?: number
  size?: number
}

export interface KeywordSearchItem {
  keyword: Keyword
  /** 순위권 밖이면 null */
  trendRanking: RankingPosition | null
  potentialRanking: RankingPosition | null
  badges: Badge[]
  /** 연관도 내림차순 */
  relatedKeywords: RelatedKeyword[]
  /** 최근 30일 추이 (스파크라인용) */
  recentTrend: TrendPoint[]
}

export interface KeywordSearchResult {
  /** 순위 기준 스냅샷 집계 시점 (ISO 8601) */
  snapshotAt: string
  items: KeywordSearchItem[]
  page: number
  size: number
  totalCount: number
}
