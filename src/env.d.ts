/// <reference types="msw/vite/client" />

interface ImportMetaEnv {
  /** 'true'면 개발 서버에서 MSW 목 API를 사용한다. 핸들러가 없는 요청은 그대로 통과한다 (실제 백엔드 연결은 Vite proxy 설정 후). */
  readonly VITE_API_MOCKING?: 'true' | 'false'
}
