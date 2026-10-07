import { delay, http, HttpResponse } from 'msw'
import { API_BASE_URL } from '@/api/client'
import type {
  KeywordSearchItemDto,
  KeywordSearchResponseDto,
  RankingPositionDto,
} from '@/api/keyword/dto'
import { MOCK_SNAPSHOT_AT, mockKeywordDb, recentTrendOf } from '@/mocks/keyword/db'
import { mockRankingDb } from '@/mocks/ranking/db'
import type { BadgeType, KeywordSearchSort } from '@/models/keyword'
import type { RankingType } from '@/models/ranking'

/** 검색용 목 데이터(뱃지·연관어·포텐셜 순위)를 갖춘 키워드만 검색 대상으로 한다. */
const SEARCHABLE_KEYWORD_IDS = [1, 2]

const keywordById = (id: number) => mockKeywordDb.keywords.find((keyword) => keyword.id === id)!

function rankingOf(rankingType: RankingType, keywordId: number): RankingPositionDto | null {
  const snapshot = mockRankingDb.snapshots.find(
    (row) => row.rankingType === rankingType && row.keywordId === keywordId,
  )
  return snapshot ? { rank: snapshot.rank, changeAmount: snapshot.changeAmount } : null
}

/** KEYWORD, RANKING_SNAPSHOT, KEYWORD_BADGE, KEYWORD_RELATION, TREND_INDEX_HISTORY 행을 조합해 검색 결과 항목을 만든다. */
function toSearchItem(keywordId: number): KeywordSearchItemDto {
  return {
    keyword: keywordById(keywordId),
    trendRanking: rankingOf('TREND', keywordId),
    potentialRanking: rankingOf('POTENTIAL', keywordId),
    badges: mockKeywordDb.keywordBadges
      .filter((badge) => badge.keywordId === keywordId && badge.isActive)
      .map(({ badgeType, awardedAt }) => ({ badgeType, awardedAt })),
    relatedKeywords: mockKeywordDb.relations
      .filter((relation) => relation.sourceKeywordId === keywordId)
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .map((relation) => ({
        keyword: keywordById(relation.targetKeywordId),
        relevanceScore: relation.relevanceScore,
      })),
    recentTrend: recentTrendOf(keywordId),
  }
}

/** 해당 랭킹의 순위 오름차순, 순위권 밖(null)은 뒤로 */
function compareBy(sort: KeywordSearchSort) {
  const key = sort === 'TREND_RANK' ? 'trendRanking' : 'potentialRanking'
  return (a: KeywordSearchItemDto, b: KeywordSearchItemDto) =>
    (a[key]?.rank ?? Infinity) - (b[key]?.rank ?? Infinity)
}

export const keywordHandlers = [
  http.get<never, never, KeywordSearchResponseDto>(
    `${API_BASE_URL}/keywords/search`,
    async ({ request }) => {
      await delay()
      const params = new URL(request.url).searchParams
      const query = params.get('query')?.trim() ?? ''
      const badgeTypes = params.getAll('badgeTypes') as BadgeType[]
      const sort = (params.get('sort') ?? 'TREND_RANK') as KeywordSearchSort
      const page = Number(params.get('page') ?? 0)
      const size = Number(params.get('size') ?? 20)

      const items = SEARCHABLE_KEYWORD_IDS.map(toSearchItem)
        // 키워드명 또는 연관어 이름에 검색어가 포함되면 일치
        .filter(
          (item) =>
            !query ||
            [item.keyword, ...item.relatedKeywords.map((related) => related.keyword)].some((keyword) =>
              keyword.name.includes(query),
            ),
        )
        // 선택한 뱃지 중 하나라도 가지고 있으면 일치 (OR)
        .filter(
          (item) =>
            badgeTypes.length === 0 || item.badges.some((badge) => badgeTypes.includes(badge.badgeType)),
        )
        .sort(compareBy(sort))

      return HttpResponse.json({
        snapshotAt: MOCK_SNAPSHOT_AT,
        items: items.slice(page * size, (page + 1) * size),
        page,
        size,
        totalCount: items.length,
      })
    },
  ),
]
