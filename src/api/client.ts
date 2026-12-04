import { createHttpClient } from '@/lib/http'
import { useAuthStore } from '@/stores/useAuthStore'

/** 같은 출처 경로. 개발 서버는 vite.config.ts의 server.proxy가 백엔드로 넘긴다. */
export const API_BASE_URL = '/api/v1'

/** 모든 도메인 API가 공유하는 HTTP Client */
export const httpClient = createHttpClient({
  baseUrl: API_BASE_URL,
  getAccessToken: () => useAuthStore.getState().accessToken,
  // TODO: SessionManager.refresh 구현 시 연결. 그 전까지는 401을 재시도하지 않는다.
  onUnauthorized: async () => false,
})
