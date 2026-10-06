import type { CategoryDto } from '@/api/category/dto'

/** CATEGORY 행 */
export type MockCategory = CategoryDto

/** KEYWORD_CATEGORY 행 */
export interface MockKeywordCategory {
  keywordId: number
  categoryId: number
}

/**
 * category MSW 핸들러가 사용하는 가짜 DB.
 * 관심 카테고리(USER_CATEGORY)는 PUT으로 바뀌므로 auth 목 DB처럼 localStorage에 저장한다.
 * keyword 핸들러도 카테고리 필터에 keywordCategories를 사용한다.
 */
export interface MockCategoryDb {
  readonly categories: readonly MockCategory[]
  readonly keywordCategories: readonly MockKeywordCategory[]
  /** USER_CATEGORY 조회. 사용자 ID는 MockAuthDb.verifyAccessToken으로 얻는다. */
  getUserCategoryIds(userId: number): number[]
  /** USER_CATEGORY 전체 덮어쓰기 */
  setUserCategoryIds(userId: number, categoryIds: number[]): void
}
