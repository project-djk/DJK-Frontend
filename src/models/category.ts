export interface Category {
  id: number
  name: string
}

export interface UpdateMyCategoriesInput {
  /** 이 목록으로 관심 카테고리를 전체 덮어쓴다 (빈 배열이면 전부 해제) */
  categoryIds: number[]
}
