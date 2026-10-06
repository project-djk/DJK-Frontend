import type { RankingPositionDto } from '@/api/keyword/dto'
import { MOCK_SNAPSHOT_AT, mockKeywordDb } from '@/mocks/keyword/db'
import type { RankingType } from '@/models/ranking'

/** RANKING_SNAPSHOT 행 (rank = rank_position) */
export interface MockRankingSnapshot extends RankingPositionDto {
  rankingType: RankingType
  keywordId: number
  /** 0~1 */
  trendScore: number
  /** ISO 8601 */
  snapshotAt: string
}

/**
 * ranking MSW 핸들러가 사용하는 고정 데이터 (읽기 전용).
 * keyword 핸들러도 trendRanking/potentialRanking을 채울 때 사용한다.
 */
export interface MockRankingDb {
  readonly snapshots: readonly MockRankingSnapshot[]
}

const TREND_CHANGE_AMOUNTS = [0, 2, -1, null, 3, 1, -2, 0, null, 4, -3, 1]

/** TREND 최신 스냅샷. 지수는 각 키워드의 마지막 TREND_INDEX_HISTORY 값과 같다. RISING/POTENTIAL은 해당 엔드포인트 구현 시 추가한다. */
const trendSnapshots: MockRankingSnapshot[] = mockKeywordDb.keywords.map((keyword, index) => ({
  rankingType: 'TREND',
  keywordId: keyword.id,
  rank: index + 1,
  changeAmount: TREND_CHANGE_AMOUNTS[index],
  trendScore: mockKeywordDb.trendIndexHistory.filter((point) => point.keywordId === keyword.id).at(-1)!
    .trendScore,
  snapshotAt: MOCK_SNAPSHOT_AT,
}))

export const mockRankingDb: MockRankingDb = {
  snapshots: trendSnapshots,
}
