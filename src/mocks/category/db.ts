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
 * keyword 핸들러도 카테고리 필터에 keywordCategories를 사용한다.
 */
export interface MockCategoryDb {
  readonly categories: readonly MockCategory[]
  readonly keywordCategories: readonly MockKeywordCategory[]
}
