import type { RankingPositionDto } from '@/api/keyword/dto'
import { MOCK_SNAPSHOT_AT, mockKeywordDb, recentTrendOf } from '@/mocks/keyword/db'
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

/** 스냅샷 시점 지수 = 키워드의 마지막 TREND_INDEX_HISTORY 값 */
const latestScoreOf = (keywordId: number) => recentTrendOf(keywordId).at(-1)!.trendScore

/** TREND 최신 스냅샷. RISING은 해당 엔드포인트 구현 시 추가한다. */
const trendSnapshots: MockRankingSnapshot[] = mockKeywordDb.keywords.map((keyword, index) => ({
  rankingType: 'TREND',
  keywordId: keyword.id,
  rank: index + 1,
  changeAmount: TREND_CHANGE_AMOUNTS[index],
  trendScore: latestScoreOf(keyword.id),
  snapshotAt: MOCK_SNAPSHOT_AT,
}))

/** 검색용 목 데이터: 두쫀쿠(1), 강릉 길감자(2)의 POTENTIAL 순위. 트렌드 순위와 순서가 반대라 정렬 확인용 */
const potentialSnapshots: MockRankingSnapshot[] = [
  { keywordId: 1, rank: 9, changeAmount: -1 },
  { keywordId: 2, rank: 4, changeAmount: 2 },
].map((row) => ({
  ...row,
  rankingType: 'POTENTIAL',
  trendScore: latestScoreOf(row.keywordId),
  snapshotAt: MOCK_SNAPSHOT_AT,
}))

export const mockRankingDb: MockRankingDb = {
  snapshots: [...trendSnapshots, ...potentialSnapshots],
}
