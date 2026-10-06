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

/** PUT /users/me/categories 요청. USER_CATEGORY를 이 목록으로 전체 덮어쓴다. 응답은 204 (가정) */
export interface UpdateMyCategoriesRequestDto {
  /** CATEGORY.id 목록 */
  categoryIds: number[]
}
