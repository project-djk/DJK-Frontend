interface ImportMetaEnv {
  /** 'true'면 개발 서버에서 MSW 목 API를 사용한다. 핸들러가 없는 요청은 Vite proxy를 거쳐 실제 백엔드로 간다. */
  readonly VITE_API_MOCKING?: 'true' | 'false'
}
