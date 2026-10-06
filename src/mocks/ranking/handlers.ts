import { delay, http, HttpResponse } from 'msw'
import { API_BASE_URL } from '@/api/client'
import type { RankingResponseDto } from '@/api/ranking/dto'
import { MOCK_SNAPSHOT_AT, mockKeywordDb } from '@/mocks/keyword/db'
import { mockRankingDb } from '@/mocks/ranking/db'
import type { RankingType } from '@/models/ranking'

/** 스냅샷 행에 키워드(KEYWORD)와 최근 추이(TREND_INDEX_HISTORY)를 붙여 순위 오름차순 응답을 만든다. */
function toRankingResponse(rankingType: RankingType): RankingResponseDto {
  const items = mockRankingDb.snapshots
    .filter((snapshot) => snapshot.rankingType === rankingType)
    .sort((a, b) => a.rank - b.rank)
    .map((snapshot) => ({
      rank: snapshot.rank,
      changeAmount: snapshot.changeAmount,
      keyword: mockKeywordDb.keywords.find((keyword) => keyword.id === snapshot.keywordId)!,
      trendScore: snapshot.trendScore,
      recentTrend: mockKeywordDb.trendIndexHistory
        .filter((point) => point.keywordId === snapshot.keywordId)
        .map(({ measuredAt, trendScore }) => ({ measuredAt, trendScore })),
    }))
  return { rankingType, snapshotAt: MOCK_SNAPSHOT_AT, items }
}

export const rankingHandlers = [
  http.get<never, never, RankingResponseDto>(`${API_BASE_URL}/rankings/trend`, async () => {
    await delay()
    return HttpResponse.json(toRankingResponse('TREND'))
  }),
]
