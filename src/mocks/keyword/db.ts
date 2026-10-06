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

/** 키워드별 최근 7일 일 단위 지수. 앞 순서의 키워드일수록 지수가 높다. */
const trendIndexHistory: MockTrendIndex[] = keywords.flatMap((keyword, index) =>
  Array.from({ length: 7 }, (_, day) => ({
    keywordId: keyword.id,
    measuredAt: new Date(Date.parse(MOCK_SNAPSHOT_AT) - (6 - day) * DAY_MS).toISOString(),
    trendScore: Number(
      (0.95 - index * 0.05 - (6 - day) * 0.01 + ((index + day) % 3) * 0.01).toFixed(4),
    ),
  })),
)

/** relations, keywordBadges는 해당 엔드포인트를 구현할 때 채운다. */
export const mockKeywordDb: MockKeywordDb = {
  keywords,
  trendIndexHistory,
  relations: [],
  keywordBadges: [],
}
