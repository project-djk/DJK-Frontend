import type { Ranking, RankingType } from '@/models/ranking'

/** /api/v1/rankings/* 호출. 응답은 DTO → 모델로 변환해 DTO가 이 계층 밖으로 나가지 않게 한다. */
export interface RankingApi {
  /**
   * GET /rankings/trend | /rankings/rising | /rankings/potential
   * 세 엔드포인트의 응답 형태가 같아 type으로 경로를 고른다.
   */
  getRanking(type: RankingType): Promise<Ranking>
}
