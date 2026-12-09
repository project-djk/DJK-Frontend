# 작업: 상세검색 기준 날짜 선택

먼저 [`AGENTS.md`](../../AGENTS.md)의 작업 규칙을 읽는다. 이 작업은 상세검색 화면(`/search`)과 그 API 연결만 다룬다.

## 요구사항

`/search`의 옵션 줄(뱃지·정렬 드롭다운 옆)에서 **기준 날짜를 골라 그날의 검색 결과**를 본다. 날짜 칸 양옆의 ‹ › 버튼으로 **데이터가 있는 이전·다음 날짜**로 넘긴다. 검색어·뱃지·정렬은 날짜를 바꿔도 그대로 유지된다.

## 백엔드 변경 (2026-12-08 develop 머지, EC2 반영 확인)

명세: [키워드 상세 검색](https://app.notion.com/p/kuclubunion/35b991323bb783dd86f38129ee2387f9) (백엔드 이슈 #37, PR #38)

- `GET /keywords/search`에 선택 파라미터 **`date`**(`YYYY-MM-DD`, KST)가 생겼다.
  - 없으면 지금처럼 최신 배치 기준이다.
  - 있으면 **기준 배치** = 그 날짜까지의 마지막 배치다. 그날 배치가 없으면 이전 가장 가까운 배치를 쓰고, 미래 날짜면 최신 배치를 쓴다.
  - 검색 대상, 순위, `rankChange`, `badges`, 뱃지 필터, `trendLine`의 끝이 모두 기준 배치 기준이다. **연관어(`relatedKeywords`)만 날짜와 관계없이 최신 값이다.**
  - 형식이 틀리면 400 `잘못된 요청 파라미터입니다.`다 (예: `abc`, `2026-13-01`).
- 응답 `details`에 **`prevDate`·`nextDate`**(`YYYY-MM-DD` 또는 `null`)가 생겼다.
  - 기준 배치 날짜의 앞뒤로 배치가 있는 가장 가까운 날짜이고, 없으면 `null`이다.
  - `date`를 보내지 않아도 온다.
- `snapshotAt`은 **실제로 쓴 기준 배치 시각**이다 (KST, 오프셋 없음).
  - 요청한 날짜에 배치가 없으면 `snapshotAt`의 날짜가 요청한 날짜와 다르다. 백엔드는 이 경우 화면에 알리라고 한다.
- 첫 배치보다 이전 날짜면 `snapshotAt: null`, `items: []`, `totalElements: 0`, `prevDate: null`이고, `nextDate`는 첫 배치 날짜다.
- **`/rankings/trend|rising|potential`은 없어졌다 (404).** 트렌드·포텐셜 랭킹은 상세검색의 `sort=TREND|POTENTIAL`이 맡는다.
- 뱃지 필터 규칙도 바뀌었다 (백엔드 PR #34). 이제 "하나라도 가진 키워드"가 아니라 다음 둘 중 하나에 맞는 키워드다.
  - 고른 뱃지만 가진 키워드
  - 고른 뱃지를 모두 가진 키워드

  요청 형태는 같아서 코드는 그대로 두고 주석과 문서만 고친다.

### EC2 데이터 (2026-12-09 확인)

| 요청 | `snapshotAt` | `prevDate` | `nextDate` | 건수 |
|---|---|---|---|---|
| `date` 없음 | `2026-12-06T15:00:00` | `2026-12-05` | `null` | 51 |
| `date=2026-12-05` | `2026-12-05T15:00:00` | `2026-12-04` | `2026-12-06` | 51 |
| `date=2026-10-26` (첫 배치) | `2026-10-26T15:00:00` | `null` | `2026-10-27` | 25 |
| `date=2020-01-01` (첫 배치 이전) | `null` | `null` | `2026-10-26` | 0 |
| `date=2026-12-09` (오늘, 배치 없음) | `2026-12-06T15:00:00` | `2026-12-05` | `null` | 51 |
| `date=abc` | 400 | | | |

- 배치는 2026-10-26부터 2026-12-06까지 **하루 1번, 빠진 날 없이** 있다. "배치 없는 날짜"는 12-07 이후 날짜로만 확인할 수 있다.
- `date=2026-12-05&q=솔크`는 6건이다. 날짜와 검색어가 함께 적용된다.

## 현재 상태

- `src/pages/SearchPage.tsx`는 URL 쿼리(`query`, `badgeTypes`, `sort`)를 `readFilters`/`toSearchParams`로 읽고 쓴다. 기본값은 URL에서 생략한다.
- 옵션 줄(`<div className="mt-4 flex gap-2">`)에 `Dropdown` 두 개(뱃지, 정렬)가 있다. 버튼 스타일은 `h-12 rounded-lg border border-zinc-200 bg-white px-4 font-semibold hover:bg-zinc-50`이다.
- 결과 머리 오른쪽에 "업데이트 일시 {snapshotAt}"이 있다 (`formatDateTime`).
- `useKeywordSearch`(`src/api/keyword/hooks.ts`)는 `useInfiniteQuery`이고 `queryKey`에 입력 전체가 들어간다. `placeholderData: keepPreviousData`라 조건을 바꾸는 동안 이전 결과가 흐리게(`isPlaceholderData`) 보인다.
- `src/api/ranking/*`, `src/models/ranking.ts`는 어느 화면도 쓰지 않는다. 지금은 없어진 `/rankings/*`를 부른다.

## 할 일

### 1. 모델·DTO·mapper·api (`src/models/keyword.ts`, `src/api/keyword/{dto,mapper,api}.ts`)

- `KeywordSearchInput`에 `date?: string`을 추가한다. 주석은 "기준 날짜 YYYY-MM-DD (KST). 없으면 최신 배치"다.
- `KeywordSearchResult`에 `prevDate: string | null`, `nextDate: string | null`을 추가한다. 주석은 "데이터가 있는 이전·다음 날짜 YYYY-MM-DD. 없으면 null"이다.
- `KeywordSearchResult.snapshotAt`의 주석에 "date를 주면 그 날짜의 기준 배치 시각"을 덧붙인다.
- `KeywordSearchParamsDto`에 `date?: string`을 추가한다. `KeywordSearchResponseDto`에 `prevDate: string | null`, `nextDate: string | null`을 추가한다.
- mapper `toKeywordSearchResult`에서 `prevDate`, `nextDate`를 그대로 옮긴다.
- `keywordApi.search`에서 `date`를 그대로 보낸다. `undefined`면 쿼리에 붙지 않는다 (지금 `q`와 같음).
- `KeywordSearchInput.badgeTypes` 주석 "하나라도 가진 키워드"를 "고른 뱃지만 가졌거나 고른 뱃지를 모두 가진 키워드"로 고친다.
- `hooks.ts`는 고치지 않는다. `date`가 입력에 들어가므로 `queryKey`가 저절로 바뀐다.

### 2. `src/pages/SearchPage.tsx`

**URL 상태**

- `SearchFilters`에 `date?: string`을 추가하고 URL 쿼리 키 `date`로 읽고 쓴다. 없으면 생략한다 (= 최신).
- `readFilters`는 `YYYY-MM-DD` 형식이고 **실제로 있는 날짜일 때만** 받는다. 아니면 무시한다. 그래야 `?date=abc`나 `?date=2026-02-30`이 400 에러 화면이 되지 않는다.
- 검색어·뱃지·정렬을 바꿀 때 `date`는 유지된다. `updateFilters`가 `...filters`를 펼치므로 `toSearchParams`에만 넣으면 된다.
- `useKeywordSearch`에 `date: filters.date`를 넘긴다.

**옵션 줄의 날짜 선택** (정렬 드롭다운 오른쪽, 같은 줄)

- `‹` 버튼, `<input type="date">`, `›` 버튼을 한 묶음으로 둔다. 높이와 테두리는 드롭다운 버튼과 맞춘다 (`h-12`, `border-zinc-200`, `rounded-lg`). 아이콘은 `lucide-react`의 `ChevronLeft`/`ChevronRight`(`aria-hidden`)를 쓴다.
- 날짜 칸
  - 값은 `filters.date`가 있으면 그것이다. 없으면 첫 페이지 `snapshotAt`의 날짜(앞 10자)이고, 그것도 없으면 빈 값이다.
  - `aria-label="기준 날짜"`를 단다.
  - 고르면 URL `date`를 그 값으로 바꾼다. 비우면(빈 문자열) `date`를 지운다 (= 최신).
  - `min`/`max`는 걸지 않는다. 백엔드가 없는 날짜를 앞뒤 배치로 처리하고, 아래 안내 문구가 그것을 알린다.
- `‹` 버튼: `aria-label="이전 날짜"`. 누르면 `date`를 첫 페이지의 `prevDate`로 바꾼다.
- `›` 버튼: `aria-label="다음 날짜"`. 누르면 `date`를 첫 페이지의 `nextDate`로 바꾼다.
- 두 버튼은 다음 경우 비활성(`disabled`, 흐리게)이다.
  - 해당 날짜가 `null`이다.
  - 첫 페이지가 아직 없다.
  - `isPlaceholderData`다. 이전 조건의 응답으로 이동하면 안 된다.
- 날짜는 **문자열로만 다룬다.** `new Date(...).toISOString()`처럼 UTC로 바꾸면 KST 날짜가 하루 밀린다. `snapshotAt`의 날짜는 `snapshotAt.slice(0, 10)`이다.

**결과 머리**

- "업데이트 일시"는 그대로 둔다. 기준 배치 시각이 나온다.
- `filters.date`가 있고 `snapshotAt`의 날짜와 다르면, 업데이트 일시 옆(또는 아래)에 안내 문구를 보인다. 문구는 "**{요청 날짜} 데이터가 없어 {snapshotAt 날짜} 기준으로 보여줍니다.**"이다. 날짜 표기는 `2026.12.09`처럼 점으로 쓴다.
- `filters.date`가 있고 `snapshotAt`이 `null`이면(첫 배치 이전) 결과 없음 문구를 "**이 날짜 이전의 데이터가 없습니다.**"로 바꾼다. `›`로 첫 배치 날짜로 갈 수 있다.
- 나머지(첫 페이지 로딩·에러 문구, 무한 스크롤, 행 클릭 이동, 뱃지·정렬)는 그대로 둔다.

### 3. 랭킹 모듈 삭제

- 백엔드가 `/rankings/*`를 없앴으므로 **`src/api/ranking/` 폴더와 `src/models/ranking.ts`를 지운다.**
- 지우기 전에 `grep -rn "api/ranking\|models/ranking" src`로 이 파일들 밖에서 쓰는 곳이 없는지 확인한다 (2026-12-09 기준 없음).
- `RankingPosition`(`src/models/keyword.ts`)과 `RankingPositionLabel`은 상세검색이 쓰므로 남긴다.

### 4. 문서 `docs/backend-integration.md`

- 1절 화면 표의 `/search` 설명에 "기준 날짜(‹ ›)"를 넣는다.
- 4절 "확정된 결정"의 `랭킹 모듈 (src/api/ranking)` 행을 다음으로 고친다: "백엔드가 `/rankings/*`를 없앴다(백엔드 #37). 랭킹은 `/keywords/search`의 `sort`로 본다. 모듈은 지웠다."
- 5절 "한눈에 보기" 표
  - 8~10행(`/rankings/*`)의 백엔드 칸을 "폐기 (12-08)"로 바꾼다.
  - 2행 데이터 칸을 "51건"으로 바꾼다.
- 5.2절
  - 파라미터 표에 `date` 행을 추가한다.
  - `badgeType` 설명을 새 규칙으로 고친다.
  - 응답 예시에 `prevDate`·`nextDate`를 넣는다.
  - "기준 배치" 규칙 요약과 위 EC2 표의 핵심(첫 배치 이전, 미래 날짜, 연관어는 최신)을 짧게 적는다.
- 5.8절: 제목에 "(폐기)"를 붙인다. 본문은 "백엔드 #37로 없어졌다. 랭킹은 5.2 `sort=TREND|POTENTIAL`로 본다." 한 줄로 바꾼다.
- 6절 작업 C의 콘솔 확인 줄(`rankingApi.getRanking`)은 더 이상 쓸 수 없다. 끝에 "(모듈 삭제됨)"만 덧붙인다.
- 8절 #5(Rising `changeAmount`)는 랭킹 API와 함께 없어졌다. "해결됨 (12-08): 랭킹 API 폐기로 해당 없음"으로 바꾼다.

## 고치는 파일

- `src/models/keyword.ts` (`KeywordSearchInput`, `KeywordSearchResult`만)
- `src/api/keyword/dto.ts`, `mapper.ts`, `api.ts` (search 부분만)
- `src/pages/SearchPage.tsx`
- `src/api/ranking/*`, `src/models/ranking.ts` (삭제)
- `docs/backend-integration.md` (위 항목만)

이 밖의 파일을 고쳐야 하면 멈추고 사람에게 묻는다.

## 하지 않는 것

- `hooks.ts`의 `useKeywordSearch` 수정 (입력에 `date`가 들어가면 그대로 동작한다)
- 달력 라이브러리 추가, 공용 날짜 컴포넌트·유틸 분리. 날짜 처리는 `SearchPage.tsx` 안의 작은 함수로 둔다.
- "최신으로" 버튼, 날짜 범위 제한, 키보드 단축키
- 카테고리·점수 범위·급상승만·기간 같은 다른 필터 UI
- 키워드 상세·홈 화면에 날짜 적용 (그쪽 API에는 `date`가 없다)
- 연관어를 날짜별로 보여주기 (백엔드가 최신 값만 준다)

## 완료 기준

개발 서버를 EC2에 연결해(`AGENTS.md`의 `.env.development.local`) 브라우저에서 확인한다. 네트워크 탭에서 `/api/v1/keywords/search` 요청의 쿼리를 본다.

- [ ] `/search`를 그냥 열면 요청에 `date`가 없다. 날짜 칸이 `2026-12-06`, 총 51건이고, `›`는 비활성, `‹`는 활성이다.
- [ ] `‹`를 누르면 URL이 `?date=2026-12-05`가 된다. 요청에 `date=2026-12-05`가 붙고, 업데이트 일시가 `2026.12.05 15:00`이 된다. 다시 `›`를 누르면 `2026-12-06`이고 `›`가 비활성이 된다.
- [ ] 날짜 칸에서 `2026-10-26`을 고르면 25건이 나오고 `‹`가 비활성이다.
- [ ] 날짜 칸에서 `2020-01-01`을 고르면 "이 날짜 이전의 데이터가 없습니다."가 나온다. `‹`는 비활성이고, `›`를 누르면 `2026-10-26`으로 간다.
- [ ] 날짜 칸에서 `2026-12-09`를 고르면 12-06 결과가 나오고 "2026.12.09 데이터가 없어 2026.12.06 기준으로 보여줍니다."가 보인다.
- [ ] `?date=2026-12-05&query=솔크`로 열면 6건이다. 이 상태에서 뱃지·정렬을 바꿔도 URL에 `date`가 남는다. 날짜를 바꿔도 검색어·뱃지·정렬이 남는다.
- [ ] `?date=abc`, `?date=2026-02-30`으로 열면 `date` 없이 요청하고(최신), 에러 화면이 나오지 않는다.
- [ ] 날짜를 바꾸는 동안(이전 결과가 흐릴 때) ‹ › 가 비활성이다.
- [ ] 날짜를 고른 상태에서 표 끝까지 스크롤하면 `page=1`, `page=2` 요청에도 같은 `date`가 붙는다.
- [ ] 날짜 칸을 비우면 URL에서 `date`가 빠지고 최신 결과가 나온다.
- [ ] `grep -rn "api/ranking\|models/ranking\|rankingApi\|useRanking" src`의 결과가 없다.
- [ ] `npm run lint -- --deny-warnings`, `npm run build`가 통과한다.
