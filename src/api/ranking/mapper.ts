import type { RankingResponseDto } from '@/api/ranking/dto'
import type { Ranking } from '@/models/ranking'

/** DTO → 모델 변환. keyword, recentTrend 변환은 KeywordMapper를 사용한다. */
export interface RankingMapper {
  toRanking(dto: RankingResponseDto): Ranking
}
