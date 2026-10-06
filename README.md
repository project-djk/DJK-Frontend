# DJK

React 19 + TypeScript + Vite 8 기반 SPA.

| 역할 | 라이브러리 |
|---|---|
| 스타일 | Tailwind CSS v4 (`src/index.css`, 테마는 `@theme`로 설정) |
| 라우팅 | React Router v8 (Data 모드, `createBrowserRouter`) |
| 클라이언트 상태 | Zustand v5 |
| 서버 상태 | TanStack Query v5 (+ Devtools, 개발 모드에서만 표시) |
| 린트 | oxlint |

## 스크립트

```bash
npm run dev      # 개발 서버
npm run build    # 타입 체크 + 프로덕션 빌드
npm run preview  # 빌드 결과 미리보기
npm run lint     # oxlint
```

## 폴더 구조

```
src/
├─ api/          # 도메인별 dto / mapper / api / hooks + 공통 HTTP Client(client.ts)
├─ app/          # 라우터, 레이아웃, QueryClient 등 앱 전역 설정
├─ components/   # 공통 컴포넌트 (Header 등)
├─ lib/          # HTTP Client 구현, ApiError
├─ mocks/        # MSW 핸들러와 목 데이터 (개발 서버 전용)
├─ models/       # 화면에서 사용하는 모델 타입
├─ pages/        # 라우트 단위 페이지
├─ stores/       # Zustand 스토어
└─ main.tsx
```

`@/`는 `src/`를 가리킵니다 (`tsconfig.app.json`의 `paths` + Vite `resolve.tsconfigPaths`).

## 목 API (MSW)

개발 서버에서는 `.env.development`의 `VITE_API_MOCKING=true`로 MSW가 켜져 `src/mocks/handlers.ts`에 등록된 엔드포인트에 목 응답을 돌려줍니다. 프로덕션 빌드에는 포함되지 않습니다.

- 끄기: `.env.development.local`에 `VITE_API_MOCKING=false`
- 백엔드가 완성된 엔드포인트는 `src/mocks/handlers.ts`에서 해당 핸들러를 제거

## 메모

- `react-router-dom`은 v8에서 없어졌습니다. `react-router`에서 import하고, `RouterProvider`만 `react-router/dom`에서 가져옵니다.
- 서버 데이터는 TanStack Query로, UI 상태만 Zustand로 관리합니다.
- 배포할 때는 모든 경로를 `index.html`로 보내는 SPA fallback 설정이 필요합니다.
