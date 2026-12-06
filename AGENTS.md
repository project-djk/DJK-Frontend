# AGENTS.md

이 저장소에서 작업하는 에이전트를 위한 진입점이다. 작업을 시작하기 전에 아래 문서를 순서대로 읽는다.

1. 이 파일 (작업 규칙)
2. [`docs/backend-integration.md`](docs/backend-integration.md): 프로젝트 개요, 진행 상황, 엔드포인트별 명세와 프론트 연결점, 병렬 작업 분할
3. [`README.md`](README.md): 스택, 스크립트, 폴더 구조, 배포

`docs/API-doc-v1.csv`, `docs/DB-Schema.md`는 백엔드 확정 전 초안이다. **참고하지 않는다.** 기준은 노션 API 명세서와 백엔드 코드다 (`docs/backend-integration.md` 1절).

## 작업 원칙

- **먼저 생각하고 묻는다.** 가정은 드러내고, 해석이 여러 개면 고르지 말고 제시한다. 문서에 없는 결정(새 UI, 명세에 없는 필드 등)은 임의로 정하지 말고 사람에게 묻는다.
- **최소한으로 만든다.** 요청받지 않은 기능, 한 번 쓰는 추상화, 쓰지 않는 설정을 만들지 않는다.
- **맡은 범위만 고친다.** 주변 코드·주석·포맷을 "개선"하지 않는다. 기존 스타일을 따른다. 자기 변경으로 쓰이지 않게 된 import·변수·함수만 지운다. 원래 쓰이지 않던 코드는 지우지 말고 보고한다.
- **검증 기준을 정하고 확인한다.** 작업마다 `docs/backend-integration.md`의 "완료 기준"을 실제 백엔드로 확인한다.

## 명령

```bash
npm ci                          # 의존성 설치 (Node 24.x)
npm run dev                     # 개발 서버 (http://localhost:5173)
npm run lint -- --deny-warnings # CI와 같은 lint
npm run build                   # 타입 체크 + 빌드 (CI와 같음)
npm audit --omit=dev --audit-level=high   # CI와 같은 보안 검사
```

배포된 백엔드(EC2)로 개발 서버를 띄우려면 저장소 루트에 `.env.development.local`을 만든다 (`*.local`은 gitignore 대상, 커밋하지 않는다).

```
API_PROXY_TARGET=http://3.34.140.255
```

## 코드 규칙 (요약)

- API 계층: `src/api/<도메인>/`의 `dto.ts`(백엔드 응답 형태 그대로) → `mapper.ts`(DTO → 모델) → `api.ts`(HTTP 호출) → `hooks.ts`(TanStack Query). 화면은 `src/models/`의 모델만 쓰고 DTO를 import하지 않는다.
- 응답 래퍼 `{ isSuccess, message, details }`는 `src/lib/http.ts`가 벗긴다. `api.ts`는 `details` 형태만 다룬다.
- **점수는 모델에서 0~1이다.** 백엔드는 0~100을 내려주므로 mapper에서 `toUnitScore`(`src/api/common/mapper.ts`)로 변환한다.
- 에러는 `ApiError`(`status`, `message`, `details`) 하나다. 백엔드 에러에 코드가 없으므로 화면은 `status`로 분기한다 (404 = 리소스 없음).
- 훅은 rules-of-hooks lint가 인식하도록 `export const useX: XHooks['useX'] = ...`처럼 개별 export한다.
- import 경로는 `@/` (= `src/`). `react-router-dom`은 없다. `react-router`에서 import한다.

## Git·PR

- `main`에 직접 커밋하지 않는다. 브랜치를 만들어 PR을 연다. **`main`에 머지되면 바로 Production에 배포된다.**
- 커밋 메시지는 한국어 Conventional Commits: `feat: ...`, `fix: ...`, `chore: ...`, `docs: ...`.
- PR 본문은 `.github/PULL_REQUEST_TEMPLATE.md` 형식을 따른다.
- PR을 열면 CI(`verify`: lint, 빌드, `npm audit`)가 돌고 통과하면 Vercel Preview가 배포된다. URL은 PR 댓글과 Actions 실행 요약(Summary)에 나온다.
- 병렬 작업 중이면 `docs/backend-integration.md` 6절의 **파일 경계**를 지킨다. 다른 작업 영역의 코드는 고치지 않는다. 고쳐야 하면 멈추고 사람에게 알린다.
