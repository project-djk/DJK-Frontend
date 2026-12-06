import { createHttpClient } from '@/lib/http'

/** 같은 출처 경로. 개발 서버는 vite.config.ts의 server.proxy가, Vercel은 vercel.json의 rewrite가 백엔드로 넘긴다. */
export const API_BASE_URL = '/api/v1'

/** 모든 도메인 API가 공유하는 HTTP Client */
export const httpClient = createHttpClient({ baseUrl: API_BASE_URL })
