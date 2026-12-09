/** 키워드 기본 정보. 다른 모델에 중첩되는 공통 객체 */
export interface Keyword {
  id: number
  name: string
}

/** 뱃지 타입 (백엔드 BadgeType ENUM, 6종). 한 키워드가 여러 개를 동시에 가질 수 있다. */
export type BadgeType =
  | 'TREND_NEW'
  | 'POTENTIAL_NEW'
  | 'TREND_REENTER'
  | 'POTENTIAL_REENTER'
  | 'RISING'
  | 'STEADY'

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

/** 키워드 상세의 대표 연관어 (연관도 1위). 백엔드가 id를 주지 않아 이름만 있다. */
export interface TopRelatedKeyword {
  name: string
  /** 연관도 0~1 */
  relevanceScore: number
}

/** 연관어 순위 목록의 한 항목. 배열 순서가 순위다. */
export interface RelatedKeywordRanking {
  keyword: Keyword
  /** 연관도 0~1 */
  relevanceScore: number
}

export interface RelatedKeywordRankingInput {
  /** 최대 연관어 개수 */
  limit?: number
}

/** 키워드 상세 페이지 상단 영역 */
export interface KeywordDetail {
  keyword: Keyword
  /** 키워드가 속한 카테고리 이름 */
  categories: string[]
  /** 순위권 밖이면 null */
  trendRanking: RankingPosition | null
  potentialRanking: RankingPosition | null
  /** 연관어가 없으면 null */
  topRelatedKeyword: TopRelatedKeyword | null
  badges: BadgeType[]
  /** 검색 지수: 최신 TREND 스냅샷의 트렌드 지수 (0~1). TREND 랭킹 밖이면 null */
  searchScore: number | null
  /** 직전 TREND 스냅샷 대비 검색 지수 차이 (0~1 스케일). 비교할 값이 없으면 null */
  searchScoreChange: number | null
}

/** 트렌드 지수 그래프. 둘 다 시간 오름차순 */
export interface TrendIndex {
  history: TrendPoint[]
  /** 예측치. measuredAt은 예측 대상 시점 */
  forecast: TrendPoint[]
}

export interface RelationGraphInput {
  /** 펼칠 단계 수 (1~3) */
  depth?: number
  /** 1단계 노드 수 */
  limit?: number
  /** 2·3단계에서 노드마다 펼칠 연관어 수 */
  childLimit?: number
}

/** 연관어 그래프 노드. depth는 기준 키워드 0, 연관어 1~3 */
export interface RelationGraphNode extends Keyword {
  depth: number
}

export interface RelationGraphEdge {
  sourceKeywordId: number
  targetKeywordId: number
  /** 연관도 0~1 */
  relevanceScore: number
}

/**
 * 연관어 그래프. nodes에는 기준 키워드도 포함된다 (맨 앞, 이어서 depth 오름차순).
 * edges는 탐색 순서이며 이미 있는 노드·기준 키워드로 되돌아가는 관계도 들어 있다.
 */
export interface RelationGraph {
  nodes: RelationGraphNode[]
  edges: RelationGraphEdge[]
}

/** 정렬 기준. 트렌드 지수순 / Potential 점수순이며 값이 없는 키워드는 뒤로 간다. */
export type KeywordSearchSort = 'TREND' | 'POTENTIAL'

export interface KeywordSearchInput {
  /** 키워드 이름 포함 검색 + 이름이 정확히 같은 키워드의 연관어 */
  query?: string
  /** 고른 뱃지만 가졌거나 고른 뱃지를 모두 가진 키워드 */
  badgeTypes?: BadgeType[]
  sort?: KeywordSearchSort
  /** 기준 날짜 YYYY-MM-DD (KST). 없으면 최신 배치 */
  date?: string
  /** 0부터 시작 */
  page?: number
  size?: number
}

export interface KeywordSearchItem {
  keyword: Keyword
  /** 순위권 밖이면 null */
  trendRanking: RankingPosition | null
  potentialRanking: RankingPosition | null
  badges: BadgeType[]
  /** 연관어 이름. 연관도 내림차순, 최대 4개 */
  relatedKeywords: string[]
  /** 최근 30일 추이 (스파크라인용) */
  recentTrend: TrendPoint[]
}

export interface KeywordSearchResult {
  /** 순위 기준 스냅샷 집계 시점 (KST, 오프셋 없음). date를 주면 그 날짜의 기준 배치 시각. 스냅샷이 없으면 null */
  snapshotAt: string | null
  /** 데이터가 있는 이전·다음 날짜 YYYY-MM-DD. 없으면 null */
  prevDate: string | null
  nextDate: string | null
  items: KeywordSearchItem[]
  page: number
  size: number
  totalCount: number
}
