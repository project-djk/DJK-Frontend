import type { BadgeDto, KeywordDto, RelationGraphEdgeDto, TrendPointDto } from '@/api/keyword/dto'

/** KEYWORD 행 */
export type MockKeyword = KeywordDto

/** TREND_INDEX_HISTORY 행 */
export interface MockTrendIndex extends TrendPointDto {
  keywordId: number
}

/** KEYWORD_RELATION 행 (sourceKeywordId = keyword_id, targetKeywordId = related_keyword_id) */
export type MockKeywordRelation = RelationGraphEdgeDto

/** KEYWORD_BADGE 행 */
export interface MockKeywordBadge extends BadgeDto {
  keywordId: number
  isActive: boolean
}

/**
 * keyword MSW 핸들러가 사용하는 고정 데이터 (읽기 전용). 핸들러가 행을 조합해 응답 DTO를 만든다.
 * 순위는 ranking 목 DB(RANKING_SNAPSHOT), 카테고리 필터는 category 목 DB(KEYWORD_CATEGORY)를 함께 사용한다.
 */
export interface MockKeywordDb {
  readonly keywords: readonly MockKeyword[]
  readonly trendIndexHistory: readonly MockTrendIndex[]
  readonly relations: readonly MockKeywordRelation[]
  readonly keywordBadges: readonly MockKeywordBadge[]
}
