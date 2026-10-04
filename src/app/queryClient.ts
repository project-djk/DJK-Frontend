import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1분간 캐시를 fresh로 취급해 불필요한 재요청 방지
      retry: 1,
    },
  },
})
