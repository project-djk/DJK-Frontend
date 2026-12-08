# 작업: 상세검색 결과 무한 스크롤

먼저 [`AGENTS.md`](../../AGENTS.md)의 작업 규칙을 읽는다. 이 작업은 상세검색 화면(`/search`)의 결과 표만 다룬다.

## 요구사항

지금 `/search`는 검색 결과의 **첫 20개만** 보여준다. 표 끝까지 스크롤하면 **다음 20개를 불러와 표 아래에 이어 붙인다.** 마지막 결과까지 불러오면 더 요청하지 않는다.

## 현재 상태 (2026-12-08 확인)

- `src/pages/SearchPage.tsx`가 `useKeywordSearch({ query, badgeTypes, sort })`로 한 페이지만 받는다. `page`·`size`를 넘기지 않아 백엔드 기본값(`page=0`, `size=20`)이 쓰인다.
- `src/api/keyword/hooks.ts`의 `useKeywordSearch`는 `useQuery` + `placeholderData: keepPreviousData`다. 조건을 바꾸는 동안 이전 결과를 흐리게(`opacity-60`) 보여준다.
- `keywordApi.search`(`src/api/keyword/api.ts`)는 이미 `page`·`size`를 받아 그대로 보낸다. 모델 `KeywordSearchResult`에 `page`, `size`, `totalCount`가 있다 (`totalCount` = 백엔드 `totalElements`).
- `useKeywordSearch`를 쓰는 곳은 `SearchPage.tsx` 하나다.
- 순번 열은 `data.page * data.size + index + 1`로 계산한다.

### 백엔드 페이지 동작 (EC2에서 확인)

- `GET /keywords/search?page=N&size=20`. `page`는 0부터, `size`는 1~100.
- 응답에 `page`, `size`, `totalElements`, `totalPages`가 있다. 지금 데이터는 조건 없이 **49건, 3페이지** (20 + 20 + 9).
- 마지막 페이지를 넘어간 `page`는 에러가 아니라 `items: []`로 온다 (200).
- `sort=TREND`, `sort=POTENTIAL` 모두 페이지끼리 겹치는 키워드가 없었다 (49개 모두 한 번씩).

## 할 일

### 1. `src/api/keyword/hooks.ts`

- `useKeywordSearch`를 **`useInfiniteQuery`로 바꾼다.** 새 훅을 따로 만들지 않고 이 훅을 고친다 (쓰는 곳이 하나뿐).
  - `queryKey`는 지금처럼 `['keywords', 'search', input]`. 조건(`query`, `badgeTypes`, `sort`)이 바뀌면 처음 페이지부터 다시 불러온다.
  - `initialPageParam: 0`. `queryFn`은 `keywordApi.search({ ...input, page: pageParam, size: SEARCH_PAGE_SIZE })`.
  - `getNextPageParam`: 지금까지 받은 개수(`(lastPage.page + 1) * lastPage.size`)가 `lastPage.totalCount`보다 작으면 `lastPage.page + 1`, 아니면 `undefined`.
  - `placeholderData: keepPreviousData`는 유지한다 (조건을 바꿀 때 표가 깜빡이지 않게).
  - 페이지 크기 `SEARCH_PAGE_SIZE = 20`은 이 파일의 상수로 둔다.
- `KeywordHooks` 인터페이스의 `useKeywordSearch` 반환 타입을 `UseInfiniteQueryResult<InfiniteData<KeywordSearchResult>, ApiError>`로 고친다. 훅 export 방식(`export const useKeywordSearch: KeywordHooks['useKeywordSearch'] = ...`)은 그대로 둔다.
- 모델, DTO, mapper, api는 바꾸지 않는다.

### 2. `src/pages/SearchPage.tsx`

- 받은 페이지의 `items`를 순서대로 이어 붙여 표에 그린다. 순번은 이어 붙인 목록의 `index + 1`.
- "총 N건"과 "업데이트 일시"는 첫 페이지 값(`totalCount`, `snapshotAt`)을 쓴다.
- 표 바로 아래에 눈에 안 보이는 감지용 요소를 두고 `IntersectionObserver`로 화면에 들어오면 `fetchNextPage()`를 부른다.
  - `hasNextPage`가 있고, `isFetchingNextPage`가 아니고, 다음 페이지 요청이 실패한 상태가 아닐 때만 부른다.
  - 감지 시점은 바닥에 닿기 조금 전이 자연스럽다 (예: `rootMargin: '200px'`).
  - 감지 로직은 이 페이지 안에 둔다. 공용 훅·컴포넌트로 빼거나 라이브러리를 추가하지 않는다.
- 표 아래 상태 문구 (기존 빈 상태 문구와 같은 스타일, `role="status"`):
  - 다음 페이지를 불러오는 중: "불러오는 중…"
  - 다음 페이지 요청 실패: "더 불러오지 못했습니다." + "다시 시도" 버튼(`fetchNextPage()`). 자동으로 다시 요청하지 않는다.
  - 마지막까지 불러왔으면 아무것도 표시하지 않는다.
- 기존 동작은 그대로 둔다: 첫 페이지 로딩·에러·결과 없음 문구, 조건 변경 시 흐리게 표시(`isPlaceholderData`), 행 클릭 이동, 필터·정렬 UI.
- 조건(검색어·뱃지·정렬)을 바꾸면 첫 20개부터 다시 보인다 (queryKey가 바뀌므로 따로 처리할 것 없음).

## 고치는 파일

- `src/api/keyword/hooks.ts` (`useKeywordSearch`와 그 인터페이스 타입만)
- `src/pages/SearchPage.tsx`

이 밖의 파일을 고쳐야 하면 멈추고 사람에게 묻는다.

## 하지 않는 것

- "더 보기" 버튼 방식, 페이지 번호 UI
- URL에 페이지 번호 저장, 뒤로 가기 때 스크롤 위치 복원
- 페이지 크기 변경 UI, 가상 스크롤(virtualization)

## 완료 기준

데이터는 매일 15:00 집계로 바뀔 수 있다. 개수가 다르면 `curl -s "http://3.34.140.255/api/v1/keywords/search?size=100"`의 `totalElements`를 기준으로 확인한다.

- [ ] `/search`: 처음에 20행. "총 49건"
- [ ] 끝까지 스크롤하면 21~40행이 붙고, 한 번 더 내리면 41~49행이 붙는다. 순번이 1~49로 끊기거나 겹치지 않는다
- [ ] 스크롤하는 동안 `totalElements`만큼 다 받을 때까지 다음 페이지를 계속 요청하고, 다 받은 뒤에는 더 요청하지 않는다. 빈 페이지가 올 때까지 요청하는 방식이 아니다. 개발자 도구 Network로 확인한다: 지금 49건이면 `page=0`, `page=1`, `page=2` 세 번 (`page=3` 요청 없음, 같은 페이지 중복 요청 없음)
- [ ] 다음 페이지를 불러오는 동안 표 아래에 "불러오는 중…"이 보인다 (Network 속도 제한으로 확인)
- [ ] 다음 페이지 요청을 실패시키면(Network 오프라인 등) "더 불러오지 못했습니다."와 "다시 시도"가 보이고, 자동으로 계속 요청하지 않는다. 다시 시도하면 이어서 붙는다
- [ ] 스크롤해서 40행까지 본 뒤 정렬을 바꾸거나 뱃지를 고르면 첫 20개부터 다시 나온다
- [ ] 결과가 20개 이하인 조건(예: 뱃지 하나 선택)에서는 추가 요청이 없다
- [ ] 첫 로딩, 첫 요청 에러, 결과 없음 문구가 지금과 같다
- [ ] `npm run lint -- --deny-warnings`, `npm run build` 통과

## 확인 방법

1. 저장소 루트에 `.env.development.local` 생성 (커밋하지 않음): `API_PROXY_TARGET=http://3.34.140.255`
2. `npm ci`, `npm run dev` → http://localhost:5173/search (5173이 쓰이고 있으면 다음 포트로 뜬다)

## PR

- 브랜치 예: `feat/search-infinite-scroll`
- 커밋 예: `feat: 상세검색 결과 무한 스크롤`
- PR을 열면 Preview URL이 댓글로 달린다. Preview에서도 완료 기준 두 번째 항목을 확인한다.
