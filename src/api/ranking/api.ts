import { httpClient } from '@/api/client'
import type { RankingResponseDto } from '@/api/ranking/dto'
import { rankingMapper } from '@/api/ranking/mapper'
import { rankingPlaceholder } from '@/api/ranking/placeholder'
import type { Ranking, RankingType } from '@/models/ranking'

/** /api/v1/rankings/* 호출. 응답은 DTO → 모델로 변환해 DTO가 이 계층 밖으로 나가지 않게 한다. */
export interface RankingApi {
  /**
   * GET /rankings/trend | /rankings/rising | /rankings/potential
   * 세 엔드포인트의 응답 형태가 같아 type으로 경로를 고른다.
   */
  getRanking(type: RankingType): Promise<Ranking>
}

const RANKING_PATHS: Record<RankingType, string> = {
  TREND: '/rankings/trend',
  RISING: '/rankings/rising',
  POTENTIAL: '/rankings/potential',
}

export const rankingApi: RankingApi = {
  getRanking: async (type) =>
    rankingMapper.toRanking(
      __USE_PLACEHOLDER__
        ? rankingPlaceholder.getRanking(type)
        : await httpClient.get<RankingResponseDto>(RANKING_PATHS[type]),
    ),
}
