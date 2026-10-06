import type { UseQueryResult } from '@tanstack/react-query'
import type { ApiError } from '@/lib/http'
import type {
  Badge,
  Keyword,
  KeywordDetail,
  KeywordSearchInput,
  KeywordSearchResult,
  RelatedKeyword,
  RelationGraph,
  RelationGraphInput,
  TrendIndex,
} from '@/models/keyword'

/**
 * 화면에서 사용하는 keyword 훅.
 * 구현 시에는 rules-of-hooks lint가 인식하도록 `export const useX: KeywordHooks['useX'] = ...`처럼 개별 export한다.
 */
export interface KeywordHooks {
  useRecommendedKeywords(): UseQueryResult<Keyword[], ApiError>
  useKeywordSearch(input: KeywordSearchInput): UseQueryResult<KeywordSearchResult, ApiError>
  useKeywordDetail(keywordId: number): UseQueryResult<KeywordDetail, ApiError>
  useKeywordTrendIndex(keywordId: number): UseQueryResult<TrendIndex, ApiError>
  useKeywordRelations(keywordId: number): UseQueryResult<RelatedKeyword[], ApiError>
  useKeywordRelationGraph(
    keywordId: number,
    input?: RelationGraphInput,
  ): UseQueryResult<RelationGraph, ApiError>
  useKeywordBadges(keywordId: number): UseQueryResult<Badge[], ApiError>
}
