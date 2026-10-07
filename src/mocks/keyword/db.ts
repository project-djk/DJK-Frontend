import type { BadgeDto, KeywordDto, RelationGraphEdgeDto, TrendPointDto } from '@/api/keyword/dto'

/** KEYWORD 행 */
export type MockKeyword = KeywordDto

/** TREND_INDEX_HISTORY 행 */
export interface MockTrendIndex extends TrendPointDto {
  keywordId: number
}

/** KEYWORD_RELATION 행 (sourceKeywordId = keyword_id, targetKeywordId = related_keyword_id) */
export type MockKeywordRelation = RelationGraphEdgeDto

/** KEYWORD_BADGE 행 */
export interface MockKeywordBadge extends BadgeDto {
  keywordId: number
  isActive: boolean
}

/**
 * keyword MSW 핸들러가 사용하는 고정 데이터 (읽기 전용). 핸들러가 행을 조합해 응답 DTO를 만든다.
 * 순위는 ranking 목 DB(RANKING_SNAPSHOT), 카테고리 필터는 category 목 DB(KEYWORD_CATEGORY)를 함께 사용한다.
 */
export interface MockKeywordDb {
  readonly keywords: readonly MockKeyword[]
  readonly trendIndexHistory: readonly MockTrendIndex[]
  readonly relations: readonly MockKeywordRelation[]
  readonly keywordBadges: readonly MockKeywordBadge[]
}

/** 목 데이터 기준 시점 (최신 스냅샷 집계 시점, 2026-10-06 00:00 KST) */
export const MOCK_SNAPSHOT_AT = '2026-10-05T15:00:00.000Z'

const DAY_MS = 24 * 60 * 60 * 1000

const KEYWORD_NAMES = [
  '두쫀쿠',
  '강릉 길감자',
  '언스페셜티몰 팝업',
  '뇨끼 파스타',
  '버터떡',
  '피스타치오 크림',
  '저속노화 식단',
  '러닝 크루',
  '성수 팝업스토어',
  '말차 라떼',
  '무화과 디저트',
  '캠핑 감성',
]

const keywords: MockKeyword[] = KEYWORD_NAMES.map((name, index) => ({ id: index + 1, name }))

/**
 * 키워드별 최근 30일 일 단위 지수. 앞 순서의 키워드일수록 최신 지수가 높다.
 * 짝수 번째 키워드는 상승, 홀수 번째는 하락 추세 (추이 그래프 색 확인용)
 */
const trendIndexHistory: MockTrendIndex[] = keywords.flatMap((keyword, index) =>
  Array.from({ length: 30 }, (_, day) => {
    const daysAgo = 29 - day
    const slope = index % 2 === 0 ? 0.004 : -0.0025
    return {
      keywordId: keyword.id,
      measuredAt: new Date(Date.parse(MOCK_SNAPSHOT_AT) - daysAgo * DAY_MS).toISOString(),
      trendScore: Number(
        (0.95 - index * 0.05 - slope * daysAgo + Math.sin((index + day) / 3) * 0.015).toFixed(4),
      ),
    }
  }),
)

/** 검색용 목 데이터: 두쫀쿠(1), 강릉 길감자(2)의 연관어 */
const relations: MockKeywordRelation[] = [
  { sourceKeywordId: 1, targetKeywordId: 6, relevanceScore: 0.92 },
  { sourceKeywordId: 1, targetKeywordId: 5, relevanceScore: 0.81 },
  { sourceKeywordId: 1, targetKeywordId: 11, relevanceScore: 0.64 },
  { sourceKeywordId: 1, targetKeywordId: 10, relevanceScore: 0.57 },
  { sourceKeywordId: 2, targetKeywordId: 4, relevanceScore: 0.78 },
  { sourceKeywordId: 2, targetKeywordId: 12, relevanceScore: 0.66 },
  { sourceKeywordId: 2, targetKeywordId: 9, relevanceScore: 0.52 },
]

/** 검색용 목 데이터: 두쫀쿠(1), 강릉 길감자(2)의 뱃지. 뱃지 필터 확인을 위해 일부만 겹치게 구성 */
const keywordBadges: MockKeywordBadge[] = [
  { keywordId: 1, badgeType: 'TREND_TOP100', awardedAt: MOCK_SNAPSHOT_AT, isActive: true },
  { keywordId: 1, badgeType: 'TREND_RISING', awardedAt: MOCK_SNAPSHOT_AT, isActive: true },
  { keywordId: 1, badgeType: 'POTENTIAL_TOP100', awardedAt: MOCK_SNAPSHOT_AT, isActive: true },
  { keywordId: 1, badgeType: 'POTENTIAL_NEW', awardedAt: MOCK_SNAPSHOT_AT, isActive: true },
  { keywordId: 2, badgeType: 'TREND_TOP100', awardedAt: MOCK_SNAPSHOT_AT, isActive: true },
  { keywordId: 2, badgeType: 'TREND_STEADY', awardedAt: MOCK_SNAPSHOT_AT, isActive: true },
  { keywordId: 2, badgeType: 'POTENTIAL_TOP100', awardedAt: MOCK_SNAPSHOT_AT, isActive: true },
  { keywordId: 2, badgeType: 'POTENTIAL_REENTER', awardedAt: MOCK_SNAPSHOT_AT, isActive: true },
]

export const mockKeywordDb: MockKeywordDb = {
  keywords,
  trendIndexHistory,
  relations,
  keywordBadges,
}

/** 키워드의 지수 시계열을 시간 오름차순 DTO로 만든다 (랭킹·검색 응답의 recentTrend) */
export function recentTrendOf(keywordId: number): TrendPointDto[] {
  return trendIndexHistory
    .filter((point) => point.keywordId === keywordId)
    .map(({ measuredAt, trendScore }) => ({ measuredAt, trendScore }))
}
