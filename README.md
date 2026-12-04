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
├─ mocks/        # 목 DB 타입 선언 (목 API는 사용하지 않음)
├─ models/       # 화면에서 사용하는 모델 타입
├─ pages/        # 라우트 단위 페이지
├─ stores/       # Zustand 스토어
└─ main.tsx
```

`@/`는 `src/`를 가리킵니다 (`tsconfig.app.json`의 `paths` + Vite `resolve.tsconfigPaths`).

## 백엔드 연결

- 백엔드: [project-djk/djk-backend](https://github.com/project-djk/djk-backend). API 명세의 기준은 노션 "DJK 트렌드 분석기 - API 명세서"입니다.
- 모든 응답은 `{ isSuccess, message, details }`로 감싸져 있습니다. HTTP Client(`src/lib/http.ts`)가 성공이면 `details`를 반환하고, 실패면 `ApiError(status, message, details)`를 던집니다. 에러 코드가 없으므로 화면은 `status`로 분기합니다.
- 백엔드에 CORS 설정이 없어서 브라우저는 항상 같은 출처의 `/api/v1`로 요청하고, 개발 서버가 `/api`를 `API_PROXY_TARGET`으로 넘깁니다. 기본값은 로컬 백엔드(`http://localhost:8080`)이고, 배포된 서버로 붙으려면 `.env.development.local`에 `API_PROXY_TARGET=http://3.34.140.255`를 넣습니다.
- Vercel에서는 `vercel.json`의 rewrite가 `/api/*`를 EC2(`http://3.34.140.255`)로 넘깁니다. EC2에 탄력적 IP가 없어 인스턴스를 중지·시작하면 IP가 바뀌므로, 그때 `vercel.json`의 주소를 고칩니다.

## 예시 응답 (백엔드 연결 전 미리보기)

개발 서버에서는 `.env.development`의 `VITE_USE_PLACEHOLDER=true`로 API 함수가 HTTP 요청 대신 `src/api/<도메인>/placeholder.ts`의 예시 응답 DTO를 mapper에 넘깁니다. 화면 구조만 보기 위한 고정 응답이라 검색어·필터·정렬은 반영되지 않습니다. 개발 서버와 Vercel Preview에서만 켤 수 있고, 그 외 빌드(Vercel Production 포함)에는 포함되지 않습니다.

- 실제 API로 바꾸기: `.env.development.local`에 `VITE_USE_PLACEHOLDER=false` (변경 후 개발 서버 재시작)
- Vercel Preview에서 켜기: Vercel 프로젝트 환경변수에 `VITE_USE_PLACEHOLDER=true`를 **Preview 환경에만** 추가
- 예시 응답 파일은 백엔드에 전달할 응답 형태 예시로도 쓸 수 있습니다.

## 배포 (Vercel)

- 배포는 GitHub Actions(`.github/workflows/ci.yml`)가 Vercel CLI로 합니다. Vercel Hobby는 조직 소유 비공개 저장소의 Git 연동 배포를 지원하지 않아서 Git 연동 배포는 꺼 두었습니다 (`vercel.json`의 `git.deploymentEnabled`).
- PR을 열면 `verify`(lint · 타입 체크 · 빌드 · `npm audit`)를 통과한 뒤 Preview로 배포됩니다. URL은 Actions 실행 요약(Summary)에 나옵니다.
- `main`에 머지되면 `verify`를 통과한 뒤 Production으로 배포됩니다.
- 저장소 Secrets에 `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`가 필요합니다.
- Node.js 버전은 `package.json`의 `engines.node`(24.x) 하나로 맞춥니다. Vercel과 CI가 모두 이 값을 읽습니다.
- `vercel.json`이 `/api/*`는 백엔드로, 나머지 모든 경로는 `index.html`로 보냅니다 (SPA fallback).
- `VITE_`로 시작하는 환경변수는 클라이언트 번들에 그대로 들어가므로 비밀 값을 넣지 않습니다.

## 메모

- `react-router-dom`은 v8에서 없어졌습니다. `react-router`에서 import하고, `RouterProvider`만 `react-router/dom`에서 가져옵니다.
- 서버 데이터는 TanStack Query로, UI 상태만 Zustand로 관리합니다.
