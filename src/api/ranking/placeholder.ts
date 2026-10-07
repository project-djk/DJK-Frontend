import { PLACEHOLDER_SNAPSHOT_AT, placeholderSeries } from '@/api/keyword/placeholder'
import type { RankingResponseDto } from '@/api/ranking/dto'
import type { RankingType } from '@/models/ranking'

/** 순위 오름차순 예시 키워드 (마라탕·요아정은 상세검색 예시와 같은 id·순위) */
const RANKING_ROWS: [id: number, name: string, changeAmount: number | null][] = [
  [6, '두쫀쿠', 3],
  [7, '강릉 길감자', 1],
  [8, '언스페셜티몰 팝업', null],
  [9, '뇨끼 파스타', -1],
  [1, '마라탕', -2],
  [10, '버터떡', 2],
  [11, '말차 라떼', 0],
  [2, '요아정', 5],
  [12, '성수 팝업스토어', -3],
  [13, '캠핑 감성', 1],
]

/**
 * 백엔드 연결 전 화면 구조 미리보기용 예시 응답 (__USE_PLACEHOLDER__일 때만 사용).
 * RankingApi와 같은 이름의 함수가 응답 DTO를 돌려준다. 세 랭킹 모두 같은 목록을 쓴다.
 */
export const rankingPlaceholder = {
  getRanking: (rankingType: RankingType): RankingResponseDto => ({
    rankingType,
    snapshotAt: PLACEHOLDER_SNAPSHOT_AT,
    items: RANKING_ROWS.map(([id, name, changeAmount], index) => {
      const trendScore = 0.95 - index * 0.04
      return {
        rank: index + 1,
        changeAmount,
        keyword: { id, name },
        trendScore,
        recentTrend: placeholderSeries(trendScore - 0.1, trendScore),
      }
    }),
  }),
}
