import type { CategoryDto } from '@/api/category/dto'
import type { Category } from '@/models/category'

/** DTO → 모델 변환. API 계층에서만 사용해 DTO가 화면 계층까지 전달되지 않게 한다. */
export interface CategoryMapper {
  toCategory(dto: CategoryDto): Category
}

export const categoryMapper: CategoryMapper = {
  toCategory: (dto) => ({ id: dto.id, name: dto.name }),
}
