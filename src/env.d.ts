/**
 * 백엔드 연결 전 화면 구조 미리보기용. true면 API 함수가 HTTP 요청 대신 api/<도메인>/placeholder.ts의 예시 응답을 쓴다.
 * 개발 서버(.env.development)나 Vercel Preview(Preview 환경변수)에서 VITE_USE_PLACEHOLDER=true일 때만 true이고,
 * 그 외 빌드(Vercel Production 포함)에서는 항상 false다 (vite.config.ts의 define).
 */
declare const __USE_PLACEHOLDER__: boolean
