import type { CategoryDto } from '@/api/category/dto'
import type { BadgeType, KeywordSearchSort } from '@/models/keyword'

/** 키워드 기본 정보 (KEYWORD 테이블 기준). 다른 응답에 중첩되는 공통 객체 */
export interface KeywordDto {
  /** KEYWORD.id (BIGINT) */
  id: number
  /** KEYWORD.name (VARCHAR 100) */
  name: string
}

/** 활성 뱃지 (KEYWORD_BADGE 기준, is_active = true만 응답) */
export interface BadgeDto {
  /** badge_type ENUM (랭킹 + 종류 10종) */
  badgeType: BadgeType
  /** KEYWORD_BADGE.awarded_at (ISO 8601) */
  awardedAt: string
}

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

/** 랭킹 안에서의 위치 (RANKING_SNAPSHOT 기준) */
export interface RankingPositionDto {
  /** RANKING_SNAPSHOT.rank_position (1~100) */
  rank: number
  /** RANKING_SNAPSHOT.change_amount. 신규 진입이면 null */
  changeAmount: number | null
}

/** 연관어 (KEYWORD_RELATION 기준) */
export interface RelatedKeywordDto {
  /** KEYWORD_RELATION.related_keyword_id의 키워드 */
  keyword: KeywordDto
  /** KEYWORD_RELATION.relevance_score (0~1) */
  relevanceScore: number
}

/** 키워드 상세의 대표 연관어 (연관도 1위) */
export interface TopRelatedKeywordDto extends RelatedKeywordDto {
  /** 최근 30일 대비 연관도 변화량 (0~1). 이력 테이블이 없어 백엔드 계산 방식 확인 필요 */
  relevanceChange: number | null
}

/** 연관어 순위 목록의 한 항목 */
export interface RelatedKeywordRankingDto extends RelatedKeywordDto {
  /** 최근 30일 대비 연관어 순위 변화량 (양수 = 상승). 신규 진입이면 null. 이력 테이블이 없어 백엔드 계산 방식 확인 필요 */
  changeAmount: number | null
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
  page: number
  size: number
  totalElements: number
  totalPages: number
  items: KeywordSearchItemDto[]
}

/** GET /keywords/{keywordId} 응답 */
export interface KeywordDetailResponseDto {
  keyword: KeywordDto
  /** KEYWORD_CATEGORY로 연결된 카테고리 */
  categories: CategoryDto[]
  trendRanking: RankingPositionDto | null
  potentialRanking: RankingPositionDto | null
  topRelatedKeyword: TopRelatedKeywordDto | null
  badges: BadgeDto[]
  /** 검색 지수: 최신 TREND_INDEX_HISTORY.trend_score로 가정 */
  trendScore: number
}

/** GET /keywords/{keywordId}/relations 응답. 연관도 내림차순 (배열 순서 = 연관어 순위) */
export type KeywordRelationsResponseDto = RelatedKeywordRankingDto[]

/** GET /keywords/{keywordId}/trend-index 응답. 둘 다 시간 오름차순 */
export interface TrendIndexResponseDto {
  /** TREND_INDEX_HISTORY 시계열 */
  history: TrendPointDto[]
  /** 예측치 (저장 테이블 없음, 서버 계산 가정) */
  forecast: TrendPointDto[]
}

/** GET /keywords/{keywordId}/badges 응답. 활성 뱃지만 */
export type KeywordBadgesResponseDto = BadgeDto[]

/** GET /keywords/{keywordId}/relation-graph 쿼리 파라미터 */
export interface RelationGraphParamsDto {
  limit?: number
}

/** 그래프 간선 (KEYWORD_RELATION 행 1개) */
export interface RelationGraphEdgeDto {
  /** KEYWORD_RELATION.keyword_id */
  sourceKeywordId: number
  /** KEYWORD_RELATION.related_keyword_id */
  targetKeywordId: number
  /** KEYWORD_RELATION.relevance_score (0~1) */
  relevanceScore: number
}

/** GET /keywords/{keywordId}/relation-graph 응답. nodes에는 기준 키워드도 포함된다. */
export interface RelationGraphResponseDto {
  nodes: KeywordDto[]
  edges: RelationGraphEdgeDto[]
}
