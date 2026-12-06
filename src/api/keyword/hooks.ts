import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query'
import { keywordApi } from '@/api/keyword/api'
import type { ApiError } from '@/lib/http'
import type {
  Badge,
  Keyword,
  KeywordDetail,
  KeywordSearchInput,
  KeywordSearchResult,
  RelatedKeywordRanking,
  RelatedKeywordRankingInput,
  RelationGraph,
  RelationGraphInput,
  TrendIndex,
} from '@/models/keyword'

/**
 * 화면에서 사용하는 keyword 훅.
 * 구현 시에는 rules-of-hooks lint가 인식하도록 `export const useX: KeywordHooks['useX'] = ...`처럼 개별 export한다.
 */
export interface KeywordHooks {
  useRecommendedKeywords(limit?: number): UseQueryResult<Keyword[], ApiError>
  useKeywordSearch(input: KeywordSearchInput): UseQueryResult<KeywordSearchResult, ApiError>
  useKeywordDetail(keywordId: number): UseQueryResult<KeywordDetail, ApiError>
  useKeywordTrendIndex(keywordId: number): UseQueryResult<TrendIndex, ApiError>
  useKeywordRelations(
    keywordId: number,
    input?: RelatedKeywordRankingInput,
  ): UseQueryResult<RelatedKeywordRanking[], ApiError>
  useKeywordRelationGraph(
    keywordId: number,
    input?: RelationGraphInput,
  ): UseQueryResult<RelationGraph, ApiError>
  useKeywordBadges(keywordId: number): UseQueryResult<Badge[], ApiError>
}

export const useRecommendedKeywords: KeywordHooks['useRecommendedKeywords'] = (limit) =>
  useQuery<Keyword[], ApiError>({
    queryKey: ['keywords', 'recommended', limit],
    queryFn: () => keywordApi.getRecommended(limit),
  })

/** 조건을 바꿔 다시 조회하는 동안 이전 결과를 유지해 표가 깜빡이지 않게 한다. */
export const useKeywordSearch: KeywordHooks['useKeywordSearch'] = (input) =>
  useQuery<KeywordSearchResult, ApiError>({
    queryKey: ['keywords', 'search', input],
    queryFn: () => keywordApi.search(input),
    placeholderData: keepPreviousData,
  })

export const useKeywordDetail: KeywordHooks['useKeywordDetail'] = (keywordId) =>
  useQuery<KeywordDetail, ApiError>({
    queryKey: ['keywords', keywordId],
    queryFn: () => keywordApi.getDetail(keywordId),
  })

export const useKeywordTrendIndex: KeywordHooks['useKeywordTrendIndex'] = (keywordId) =>
  useQuery<TrendIndex, ApiError>({
    queryKey: ['keywords', keywordId, 'trend-index'],
    queryFn: () => keywordApi.getTrendIndex(keywordId),
  })

export const useKeywordRelations: KeywordHooks['useKeywordRelations'] = (keywordId, input) =>
  useQuery<RelatedKeywordRanking[], ApiError>({
    queryKey: ['keywords', keywordId, 'relations', input],
    queryFn: () => keywordApi.getRelations(keywordId, input),
  })

export const useKeywordRelationGraph: KeywordHooks['useKeywordRelationGraph'] = (
  keywordId,
  input,
) =>
  useQuery<RelationGraph, ApiError>({
    queryKey: ['keywords', keywordId, 'relation-graph', input],
    queryFn: () => keywordApi.getRelationGraph(keywordId, input),
  })
