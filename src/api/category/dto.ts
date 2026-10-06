/** 카테고리 (CATEGORY 테이블 기준) */
export interface CategoryDto {
  /** CATEGORY.id (BIGINT) */
  id: number
  /** CATEGORY.name (VARCHAR 255) */
  name: string
}

/** GET /categories 응답. 검색/필터에 쓰는 전체 카테고리 */
export type CategoriesResponseDto = CategoryDto[]
