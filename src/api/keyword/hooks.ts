import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
  type InfiniteData,
  type UseInfiniteQueryResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import { keywordApi } from '@/api/keyword/api'
import type { ApiError } from '@/lib/http'
import type {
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
  useKeywordSearch(
    input: KeywordSearchInput,
  ): UseInfiniteQueryResult<InfiniteData<KeywordSearchResult>, ApiError>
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
}

export const useRecommendedKeywords: KeywordHooks['useRecommendedKeywords'] = (limit) =>
  useQuery<Keyword[], ApiError>({
    queryKey: ['keywords', 'recommended', limit],
    queryFn: () => keywordApi.getRecommended(limit),
  })

const SEARCH_PAGE_SIZE = 20

/**
 * 스크롤로 SEARCH_PAGE_SIZE개씩 이어 불러온다. totalCount만큼 받으면 더 요청하지 않는다.
 * 조건을 바꿔 다시 조회하는 동안 이전 결과를 유지해 표가 깜빡이지 않게 한다.
 */
export const useKeywordSearch: KeywordHooks['useKeywordSearch'] = (input) =>
  useInfiniteQuery<
    KeywordSearchResult,
    ApiError,
    InfiniteData<KeywordSearchResult>,
    readonly unknown[],
    number
  >({
    queryKey: ['keywords', 'search', input],
    queryFn: ({ pageParam }) =>
      keywordApi.search({ ...input, page: pageParam, size: SEARCH_PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      (lastPage.page + 1) * lastPage.size < lastPage.totalCount ? lastPage.page + 1 : undefined,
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
