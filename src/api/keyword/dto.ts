import type { BadgeType, KeywordSearchSort } from '@/models/keyword'

/**
 * 트렌드 지수 시계열의 한 점 (TREND_INDEX_HISTORY 기준).
 * 검색 trendLine, 랭킹 trendLine, trend-index history/forecast가 같은 형태라 공용으로 쓴다.
 */
export interface TrendPointDto {
  /** TREND_INDEX_HISTORY.measured_at (KST, 오프셋 없음. 예: '2026-12-04T15:00:00') */
  measuredAt: string
  /** 트렌드 지수 (0~100, 반올림하지 않음) */
  trendScore: number
}

/** 키워드 상세의 대표 연관어 (연관도 1위). keywordId는 오지 않는다. */
export interface TopRelatedKeywordDto {
  keywordName: string
  /** 연관도 (0~100, 반올림하지 않음) */
  relevanceScore: number
}

/** 연관어 순위 목록의 한 항목 */
export interface RelatedKeywordRankingDto {
  /** 응답 목록에서의 위치 (1부터) */
  rank: number
  relatedKeywordId: number
  relatedKeywordName: string
  /** 연관도 (0~100, 반올림하지 않음) */
  relevanceScore: number
}

/** GET /keywords/recommended 쿼리 파라미터 */
export interface RecommendedKeywordsParamsDto {
  /** 1~100, 기본 10 */
  limit?: number
}

/** 추천 검색어 한 항목 */
export interface RecommendedKeywordDto {
  keywordId: number
  keywordName: string
  /** 트렌드 지수 (0~100) */
  trendScore: number
  rankPosition: number
}

/** GET /keywords/recommended 응답. TREND 최신 스냅샷 1위부터 limit개, 순위 순 */
export interface RecommendedKeywordsResponseDto {
  /** 스냅샷이 없으면 null (keywords도 빈 배열) */
  snapshotAt: string | null
  keywords: RecommendedKeywordDto[]
}

/** GET /keywords/search 쿼리 파라미터. 배열은 같은 키를 반복해 전달한다 (예: badgeType=RISING&badgeType=STEADY). */
export interface KeywordSearchParamsDto {
  q?: string
  badgeType?: BadgeType[]
  /** trendLine 기간. 백엔드 기본 7D */
  period?: '7D' | '30D' | '90D'
  sort?: KeywordSearchSort
  /** 기준 날짜 YYYY-MM-DD (KST). 없으면 최신 배치 */
  date?: string
  page?: number
  size?: number
}

/** 검색 결과의 랭킹 위치. 랭킹에 없으면 null */
export interface KeywordSearchRankingDto {
  rankPosition: number
  /** 직전 스냅샷 순위 − 현재 순위 (양수 = 상승). 직전 스냅샷에 없었으면 null */
  rankChange: number | null
}

export interface KeywordSearchItemDto {
  keywordId: number
  keywordName: string
  /** 카테고리 이름 */
  categories: string[]
  /** 연관어 이름. 연관도 내림차순, 최대 4개 */
  relatedKeywords: string[]
  badges: BadgeType[]
  trend: (KeywordSearchRankingDto & { /** 0~100 */ trendScore: number }) | null
  potential: (KeywordSearchRankingDto & { /** 0~100 */ score: number }) | null
  /** period 기간의 트렌드 지수, 시간 오름차순 */
  trendLine: TrendPointDto[]
}

/** GET /keywords/search 응답 */
export interface KeywordSearchResponseDto {
  /** 순위 기준 스냅샷 시점 (KST, 오프셋 없음). 스냅샷이 없으면 null */
  snapshotAt: string | null
  /** 기준 배치 앞뒤로 배치가 있는 가장 가까운 날짜 YYYY-MM-DD. 없으면 null */
  prevDate: string | null
  nextDate: string | null
  page: number
  size: number
  totalElements: number
  totalPages: number
  items: KeywordSearchItemDto[]
}

/** 키워드 상세의 최신 스냅샷 순위 */
export interface KeywordDetailRankDto {
  rankPosition: number
  /** 직전 스냅샷 순위 − 현재 순위. 양수가 상승. 직전 스냅샷에 없었으면 null */
  rankChange: number | null
}

/** GET /keywords/{keywordId} 응답 */
export interface KeywordDetailResponseDto {
  keywordId: number
  keywordName: string
  /** 카테고리 이름 */
  categories: string[]
  badges: BadgeType[]
  /** 검색 지수: 최신 TREND 스냅샷의 트렌드 지수 (0~100). TREND 랭킹 밖이면 null */
  searchScore: number | null
  /** 직전 TREND 스냅샷 대비 검색 지수 차이 (0~100 스케일). 직전 스냅샷에 없었거나 searchScore가 null이면 null */
  searchScoreChange: number | null
  /** 순위권 밖이면 null */
  trend: KeywordDetailRankDto | null
  potential: KeywordDetailRankDto | null
  /** 연관어가 없으면 null */
  topRelation: TopRelatedKeywordDto | null
  /** 최신 TREND 스냅샷 시점 (KST, 오프셋 없음). 스냅샷이 없으면 null */
  snapshotAt: string | null
}

/** GET /keywords/{keywordId}/relations 쿼리 파라미터 */
export interface KeywordRelationsParamsDto {
  /** 1~100, 기본 20 */
  limit?: number
}

/** GET /keywords/{keywordId}/relations 응답. 연관도 내림차순 (배열 순서 = 연관어 순위) */
export interface KeywordRelationsResponseDto {
  keywordId: number
  keywordName: string
  relations: RelatedKeywordRankingDto[]
}

/** GET /keywords/{keywordId}/trend-index 쿼리 파라미터 */
export interface TrendIndexParamsDto {
  period?: '7D' | '30D' | '90D'
}

/** trend-index history의 한 점. changeRate는 화면에서 쓰지 않는다. */
export interface TrendIndexHistoryPointDto extends TrendPointDto {
  changeRate: number | null
}

/** GET /keywords/{keywordId}/trend-index 응답. 둘 다 시간 오름차순 */
export interface TrendIndexResponseDto {
  keywordId: number
  keywordName: string
  period: string
  history: TrendIndexHistoryPointDto[]
  /** 예측치. measuredAt은 예측 대상 시점 */
  forecast: TrendPointDto[]
}

/** GET /keywords/{keywordId}/relation-graph 쿼리 파라미터 */
export interface RelationGraphParamsDto {
  /** 펼칠 단계 수 (1~3, 기본 3) */
  depth?: number
  /** 1단계 노드 수 (1~100, 기본 20) */
  limit?: number
  /** 2·3단계에서 노드마다 펼칠 연관어 수 (1~10, 기본 5) */
  childLimit?: number
}

/** 그래프 노드. 같은 키워드는 한 번만 나오고 처음 발견된 가장 얕은 단계의 depth를 갖는다 */
export interface RelationGraphNodeDto {
  keywordId: number
  keywordName: string
  /** 기준 키워드면 true */
  root: boolean
  /** 기준 키워드 0, 연관어 1~3 */
  depth: number
}

/** 그래프 간선 (source의 연관어가 target). 이미 있는 노드나 기준 키워드로 되돌아가는 관계도 포함된다 */
export interface RelationGraphEdgeDto {
  source: number
  target: number
  /** 연관도 (0~100, 반올림하지 않음) */
  relevanceScore: number
}

/**
 * GET /keywords/{keywordId}/relation-graph 응답.
 * nodes는 기준 키워드(root)가 맨 앞, 이어서 depth 오름차순(같은 단계는 발견 순). edges는 탐색 순서.
 */
export interface RelationGraphResponseDto {
  nodes: RelationGraphNodeDto[]
  edges: RelationGraphEdgeDto[]
}
