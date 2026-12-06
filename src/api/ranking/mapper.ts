import { toUnitScore } from '@/api/common/mapper'
import { keywordMapper } from '@/api/keyword/mapper'
import type { RankingResponseDto } from '@/api/ranking/dto'
import type { Ranking } from '@/models/ranking'

/** DTO → 모델 변환. trendLine 변환은 KeywordMapper를 사용한다. */
export interface RankingMapper {
  toRanking(dto: RankingResponseDto): Ranking
}

export const rankingMapper: RankingMapper = {
  toRanking: (dto) => ({
    rankingType: dto.rankingType,
    snapshotAt: dto.snapshotAt,
    page: dto.page,
    size: dto.size,
    totalElements: dto.totalElements,
    items: dto.items.map((item) => ({
      rank: item.rankPosition,
      changeAmount: item.rankChange,
      keyword: { id: item.keywordId, name: item.keywordName },
      trendScore: toUnitScore(item.trendScore),
      scoreChange: item.changeAmount == null ? null : toUnitScore(item.changeAmount),
      badges: item.badges,
      recentTrend: item.trendLine.map(keywordMapper.toTrendPoint),
    })),
  }),
}
