import { keywordMapper } from '@/api/keyword/mapper'
import type { RankingResponseDto } from '@/api/ranking/dto'
import type { Ranking } from '@/models/ranking'

/** DTO → 모델 변환. keyword, recentTrend 변환은 KeywordMapper를 사용한다. */
export interface RankingMapper {
  toRanking(dto: RankingResponseDto): Ranking
}

export const rankingMapper: RankingMapper = {
  toRanking: (dto) => ({
    rankingType: dto.rankingType,
    snapshotAt: dto.snapshotAt,
    items: dto.items.map((item) => ({
      ...keywordMapper.toRankingPosition(item),
      keyword: keywordMapper.toKeyword(item.keyword),
      trendScore: item.trendScore,
      recentTrend: item.recentTrend.map(keywordMapper.toTrendPoint),
    })),
  }),
}
