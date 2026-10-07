import type {
  KeywordDetailResponseDto,
  KeywordRelationsResponseDto,
  KeywordSearchItemDto,
  KeywordSearchResponseDto,
  RelationGraphResponseDto,
  TrendIndexResponseDto,
  TrendPointDto,
} from '@/api/keyword/dto'

/**
 * 백엔드 연결 전 화면 구조 미리보기용 예시 응답 (__USE_PLACEHOLDER__일 때만 사용).
 * KeywordApi와 같은 이름의 함수가 응답 DTO를 돌려준다. 요청 조건(검색어·필터·정렬)은 반영하지 않는다.
 */

/** 예시 응답의 기준 시점 */
export const PLACEHOLDER_SNAPSHOT_AT = '2026-07-24T09:00:00+09:00'

const DAY_MS = 24 * 60 * 60 * 1000

/** from → to로 완만하게 변하는 일 단위 지수 시계열 (마지막 날 = 기준 시점) */
export function placeholderSeries(from: number, to: number, days = 30): TrendPointDto[] {
  return Array.from({ length: days }, (_, day) => {
    const score = from + (to - from) * (day / (days - 1)) ** 1.5 + Math.sin(day / 2) * 0.01
    return {
      measuredAt: new Date(Date.parse(PLACEHOLDER_SNAPSHOT_AT) - (days - 1 - day) * DAY_MS).toISOString(),
      trendScore: Number(Math.min(1, Math.max(0, score)).toFixed(4)),
    }
  })
}

/** 모듈 최상단에서 데이터를 만들지 않아야 프로덕션 빌드에서 이 파일이 통째로 제거된다. */
const searchItems = (): KeywordSearchItemDto[] => [
  {
    keyword: { id: 1, name: '마라탕' },
    trendRanking: { rank: 5, changeAmount: -2 },
    potentialRanking: { rank: 9, changeAmount: -1 },
    badges: [{ badgeType: 'TREND_TOP100', awardedAt: PLACEHOLDER_SNAPSHOT_AT }],
    relatedKeywords: ['마라', '훠궈', '중국음식', '배달'].map((name, index) => ({
      keyword: { id: 11 + index, name },
      relevanceScore: 0.9 - index * 0.1,
    })),
    recentTrend: placeholderSeries(0.82, 0.71),
  },
  {
    keyword: { id: 2, name: '요아정' },
    trendRanking: { rank: 8, changeAmount: 5 },
    potentialRanking: { rank: 12, changeAmount: 2 },
    badges: [
      { badgeType: 'TREND_RISING', awardedAt: PLACEHOLDER_SNAPSHOT_AT },
      { badgeType: 'TREND_TOP100', awardedAt: PLACEHOLDER_SNAPSHOT_AT },
    ],
    relatedKeywords: ['요거트', '아이스크림', '토핑', '디저트'].map((name, index) => ({
      keyword: { id: 21 + index, name },
      relevanceScore: 0.9 - index * 0.1,
    })),
    recentTrend: placeholderSeries(0.58, 0.79),
  },
  {
    keyword: { id: 3, name: '런던 베이글' },
    trendRanking: { rank: 15, changeAmount: 3 },
    potentialRanking: { rank: 27, changeAmount: -1 },
    badges: [
      { badgeType: 'TREND_RISING', awardedAt: PLACEHOLDER_SNAPSHOT_AT },
      { badgeType: 'TREND_TOP100', awardedAt: PLACEHOLDER_SNAPSHOT_AT },
    ],
    relatedKeywords: ['베이글', '브런치', '카페', '크림치즈'].map((name, index) => ({
      keyword: { id: 31 + index, name },
      relevanceScore: 0.9 - index * 0.1,
    })),
    recentTrend: placeholderSeries(0.52, 0.71),
  },
  {
    keyword: { id: 4, name: '두바이 초콜릿' },
    trendRanking: { rank: 23, changeAmount: 17 },
    potentialRanking: { rank: 81, changeAmount: -3 },
    badges: [
      { badgeType: 'TREND_RISING', awardedAt: PLACEHOLDER_SNAPSHOT_AT },
      { badgeType: 'TREND_TOP100', awardedAt: PLACEHOLDER_SNAPSHOT_AT },
    ],
    relatedKeywords: ['카페', '두바이', '카다이프', '피스타치오'].map((name, index) => ({
      keyword: { id: 41 + index, name },
      relevanceScore: 0.9 - index * 0.1,
    })),
    recentTrend: placeholderSeries(0.2, 0.96),
  },
  {
    keyword: { id: 5, name: '노이즈 캔슬링' },
    trendRanking: { rank: 27, changeAmount: 2 },
    potentialRanking: { rank: 61, changeAmount: -5 },
    badges: [{ badgeType: 'POTENTIAL_STEADY', awardedAt: PLACEHOLDER_SNAPSHOT_AT }],
    relatedKeywords: ['이어폰', '헤드폰', '여행', '집중'].map((name, index) => ({
      keyword: { id: 51 + index, name },
      relevanceScore: 0.9 - index * 0.1,
    })),
    recentTrend: placeholderSeries(0.66, 0.55),
  },
]

/** 키워드 상세의 연관어 (연관도 내림차순). id는 101부터 */
const RELATED_ROWS: [name: string, relevanceScore: number, changeAmount: number | null][] = [
  ['피스타치오', 0.98, 2],
  ['카다이프', 0.93, 5],
  ['크림', 0.89, -1],
  ['초콜릿', 0.85, 1],
  ['카페', 0.81, 3],
  ['두바이', 0.77, null],
  ['디저트', 0.72, -2],
  ['케이크', 0.68, 4],
  ['베이커리', 0.61, -3],
  ['맛집', 0.55, 1],
]

/** 기준 키워드 자신은 연관어에서 뺀다 (연관어를 눌러 이동한 페이지에서 자기 자신과 겹치지 않도록) */
const relatedOf = (keywordId: number) =>
  RELATED_ROWS.map(([name, relevanceScore, changeAmount], index) => ({
    keyword: { id: 101 + index, name },
    relevanceScore,
    changeAmount,
  })).filter((related) => related.keyword.id !== keywordId)

/** 키워드 상세는 요청한 id에 관계없이 같은 예시 키워드를 보여준다. */
export const keywordPlaceholder = {
  search: (): KeywordSearchResponseDto => {
    const items = searchItems()
    return { snapshotAt: PLACEHOLDER_SNAPSHOT_AT, items, page: 0, size: 20, totalCount: items.length }
  },

  getDetail: (keywordId: number): KeywordDetailResponseDto => {
    const [top] = relatedOf(keywordId)
    return {
      keyword: { id: keywordId, name: '두바이 초콜릿' },
      categories: [{ id: 1, name: '디저트' }],
      trendRanking: { rank: 23, changeAmount: 17 },
      potentialRanking: { rank: 81, changeAmount: -3 },
      topRelatedKeyword: { keyword: top.keyword, relevanceScore: top.relevanceScore, relevanceChange: 0.02 },
      badges: [
        { badgeType: 'TREND_RISING', awardedAt: PLACEHOLDER_SNAPSHOT_AT },
        { badgeType: 'TREND_TOP100', awardedAt: PLACEHOLDER_SNAPSHOT_AT },
      ],
      trendScore: 0.96,
    }
  },

  getTrendIndex: (): TrendIndexResponseDto => ({
    history: placeholderSeries(0.2, 0.96),
    forecast: [],
  }),

  getRelations: (keywordId: number): KeywordRelationsResponseDto => relatedOf(keywordId),

  getRelationGraph: (keywordId: number): RelationGraphResponseDto => {
    const related = relatedOf(keywordId)
    return {
      nodes: [{ id: keywordId, name: '두바이 초콜릿' }, ...related.map(({ keyword }) => keyword)],
      edges: related.map(({ keyword, relevanceScore }) => ({
        sourceKeywordId: keywordId,
        targetKeywordId: keyword.id,
        relevanceScore,
      })),
    }
  },
}
