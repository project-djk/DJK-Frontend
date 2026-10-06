import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { rankingApi } from '@/api/ranking/api'
import type { ApiError } from '@/lib/http'
import type { Ranking, RankingType } from '@/models/ranking'

/**
 * 화면에서 사용하는 ranking 훅.
 * 구현 시에는 rules-of-hooks lint가 인식하도록 `export const useX: RankingHooks['useX'] = ...`처럼 개별 export한다.
 */
export interface RankingHooks {
  useRanking(type: RankingType): UseQueryResult<Ranking, ApiError>
}

export const useRanking: RankingHooks['useRanking'] = (type) =>
  useQuery<Ranking, ApiError>({
    queryKey: ['rankings', type],
    queryFn: () => rankingApi.getRanking(type),
  })
