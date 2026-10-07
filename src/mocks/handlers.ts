import { keywordHandlers } from '@/mocks/keyword/handlers'
import { rankingHandlers } from '@/mocks/ranking/handlers'

/** MSW에 등록할 전체 핸들러. 백엔드가 완성된 엔드포인트는 여기서 핸들러를 제거하면 실제 API로 요청이 간다. */
export const handlers = [...keywordHandlers, ...rankingHandlers]
