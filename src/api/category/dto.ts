/** 카테고리 (CATEGORY 테이블 기준) */
export interface CategoryDto {
  /** CATEGORY.id (BIGINT) */
  id: number
  /** CATEGORY.name (VARCHAR 255) */
  name: string
}

/** GET /categories 응답. 검색/필터에 쓰는 전체 카테고리 */
export type CategoriesResponseDto = CategoryDto[]

/** GET /users/me/categories 응답. 로그인 사용자의 관심 카테고리 (USER_CATEGORY 매핑) */
export type MyCategoriesResponseDto = CategoryDto[]
