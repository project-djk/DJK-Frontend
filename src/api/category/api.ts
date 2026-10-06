import type { Category, UpdateMyCategoriesInput } from '@/models/category'

/** /api/v1/categories, /api/v1/users/me/categories 호출. 응답은 DTO → 모델로 변환해 DTO가 이 계층 밖으로 나가지 않게 한다. */
export interface CategoryApi {
  /** GET /categories: 전체 카테고리 목록 */
  getCategories(): Promise<Category[]>
  /** GET /users/me/categories: 내 관심 카테고리 (로그인 필요) */
  getMyCategories(): Promise<Category[]>
  /** PUT /users/me/categories: 내 관심 카테고리 전체 덮어쓰기 (로그인 필요) */
  updateMyCategories(input: UpdateMyCategoriesInput): Promise<void>
}
