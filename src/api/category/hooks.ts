import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query'
import type { ApiError } from '@/lib/http'
import type { Category, UpdateMyCategoriesInput } from '@/models/category'

/**
 * 화면에서 사용하는 category 훅.
 * 구현 시에는 rules-of-hooks lint가 인식하도록 `export const useX: CategoryHooks['useX'] = ...`처럼 개별 export한다.
 */
export interface CategoryHooks {
  useCategories(): UseQueryResult<Category[], ApiError>
  /** 로그인 상태(useAuthStore.status === 'authenticated')일 때만 요청한다. */
  useMyCategories(): UseQueryResult<Category[], ApiError>
  /** 성공 시 useMyCategories의 캐시를 무효화해 다시 조회한다. */
  useUpdateMyCategories(): UseMutationResult<void, ApiError, UpdateMyCategoriesInput>
}
