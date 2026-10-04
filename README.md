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
├─ api/      # queryOptions + API 호출 함수
├─ app/      # 라우터, 레이아웃, QueryClient 등 앱 전역 설정
├─ pages/    # 라우트 단위 페이지
├─ stores/   # Zustand 스토어
└─ main.tsx
```

`@/`는 `src/`를 가리킵니다 (`tsconfig.app.json`의 `paths` + Vite `resolve.tsconfigPaths`).

## 메모

- `react-router-dom`은 v8에서 없어졌습니다. `react-router`에서 import하고, `RouterProvider`만 `react-router/dom`에서 가져옵니다.
- 서버 데이터는 TanStack Query로, UI 상태만 Zustand로 관리합니다.
- 배포할 때는 모든 경로를 `index.html`로 보내는 SPA fallback 설정이 필요합니다.
