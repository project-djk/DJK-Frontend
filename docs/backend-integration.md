# 백엔드 API 연결 가이드

프론트엔드를 백엔드 API에 연결하는 작업의 기준 문서다. 여러 에이전트가 워크트리를 나눠 병렬로 작업할 수 있도록, 엔드포인트마다 명세·실제 응답·연결할 프론트 파일·완료 기준을 적었다.

- 최종 확인일: 2026-12-06 (백엔드 `develop` `753f23c` 기준, EC2 실제 응답으로 확인)
- 작업 A·B·C·D 완료 (2026-12-07). 4절 참고
- 작업 규칙은 [`AGENTS.md`](../AGENTS.md)를 먼저 읽는다.

## 목차

1. 프로젝트 개요와 기준 문서
2. 실행 환경과 요청 경로
3. 백엔드 공통 규칙
4. 진행 상황과 확정된 결정
5. 엔드포인트별 명세와 연결점
6. 병렬 작업 분할
7. 확인 방법과 테스트 데이터
8. 미결 사항 (백엔드 확인 필요)

---

## 1. 프로젝트 개요와 기준 문서

**DJK 트렌드 분석기**: 건국대 컴퓨터공학부 졸업 프로젝트. 수집한 키워드의 트렌드 지수로 트렌드/급상승(Rising)/포텐셜 랭킹을 만들고, 키워드별 상세(지수 추이, 연관어, 뱃지)를 보여준다.

| 구분 | 내용 |
|---|---|
| 프론트 (이 저장소) | React 19, TypeScript, Vite 8, Tailwind v4, React Router v8, TanStack Query v5. Vercel 배포 |
| 백엔드 | [project-djk/djk-backend](https://github.com/project-djk/djk-backend) (Spring Boot 3.5, JPA, QueryDSL, MySQL). 기본 브랜치 `develop`, 머지되면 EC2에 자동 배포 |
| AI 서버 | FastAPI. 트렌드 지수 예측치(forecast)를 만든다. 프론트는 직접 부르지 않는다 |
| **API 명세 (기준)** | 노션 "DJK 트렌드 분석기 - API 명세서" https://app.notion.com/p/kuclubunion/DJK-API-931991323bb783b290bf81b6f03ab321 (로그인 없이 브라우저로 열림. 각 엔드포인트 행이 별도 페이지) |
| 실제 구현 | 백엔드 `src/main/java/com/djk/domain/*/dto/*Response.java`. 노션 명세와 일치함을 확인했다 |
| 용어집 | 백엔드 `CONTEXT.md` (스냅샷, 순위 변화, 검색 지수 등의 정의) |

**화면** (시안은 3개뿐이다)

| 경로 | 파일 | 내용 |
|---|---|---|
| `/` | `src/pages/HomePage.tsx` | 로고, 추천 검색어 띠(`TrendKeywordMarquee`), 검색창 |
| `/search` | `src/pages/SearchPage.tsx` | 검색창, 뱃지 필터, 정렬, 결과 표(순위·연관어·스파크라인) |
| `/keywords/:keywordId` | `src/pages/KeywordDetailPage.tsx` | 키워드 정보·순위, 연관어 1등, 트렌드 지수 그래프, 연관어 그래프, 연관어 순위 |
| `/about` | `src/pages/AboutPage.tsx` | 비어 있음 |

랭킹 화면(트렌드/급상승/포텐셜)은 시안이 없고 이번 범위가 아니다.

---

## 2. 실행 환경과 요청 경로

백엔드에 **CORS 설정이 없고**, EC2는 **HTTP(80)만** 열려 있다. 그래서 브라우저는 항상 같은 출처의 `/api/v1/...`로 요청하고, 중간에서 백엔드로 넘긴다.

| 환경 | `/api/*`를 넘기는 곳 | 백엔드 |
|---|---|---|
| 개발 서버 (`npm run dev`) | `vite.config.ts`의 `server.proxy` | `API_PROXY_TARGET` (기본 `http://localhost:8080`, `.env.development`) |
| Vercel (Preview, Production) | `vercel.json`의 rewrite | `http://3.34.140.255` (EC2) |

- 배포된 백엔드로 개발하려면 `.env.development.local`에 `API_PROXY_TARGET=http://3.34.140.255`를 넣는다.
- EC2에 탄력적 IP가 없다. 인스턴스를 중지·시작하면 IP가 바뀌고, 그때 `vercel.json`을 고쳐야 한다.
- 로컬 백엔드를 띄우려면 Docker(MySQL)와 Java 21이 필요하다 (백엔드 README). 보통은 EC2를 쓴다.
- Swagger는 백엔드 `dev` 프로파일에서만 켜진다. 지금 EC2에서는 꺼져 있다.

배포: PR → CI(`verify`: lint, 빌드, `npm audit --omit=dev --audit-level=high`) → Vercel Preview. `main` 머지 → Production. 자세한 내용은 README "배포".

---

## 3. 백엔드 공통 규칙

### 응답 래퍼

모든 응답(성공·실패)이 같은 형태다.

```json
{ "isSuccess": true, "message": "추천 검색어를 조회하였습니다.", "details": { ... } }
```

- `src/lib/http.ts`의 `httpClient.get<T>()`가 성공이면 `details`를 `T`로 반환한다. **`dto.ts`에는 `details` 안쪽 형태만 적는다.**
- 실패면 `ApiError(status, message, details)`를 던진다. 에러 코드는 없다.

| 상황 | HTTP | 본문 |
|---|---|---|
| 파라미터 형식·범위 오류 | 400 | `{ isSuccess: false, message: "잘못된 요청 파라미터입니다.", details: null }` |
| 지수 범위 역전 (검색) | 400 | `details: { "trendMin": 90, "trendMax": 50 }` |
| 키워드·카테고리 없음 | 404 | `message: "해당 키워드를 찾을 수 없습니다."` 또는 `"해당 카테고리를 찾을 수 없습니다."` |
| 없는 경로 | 404 | Spring 기본 형식 `{ timestamp, status, error, path }`. `ApiError.message`는 "요청에 실패했습니다. (404)" |
| 서버에 연결 못 함 | (없음) | `ApiError.status === 0` |

### 값 규칙

- **점수 스케일**: DB는 0~1, **API는 0~100** (×100만 하고 반올림하지 않음. 예: `47.04`). 트렌드 지수, Potential 점수, 연관도, 점수 변화량이 모두 해당한다. **프론트 모델은 0~1**이므로 mapper에서 `toUnitScore()`(`src/api/common/mapper.ts`)로 나눈다. 화면은 지금처럼 `Math.round(x * 100)`으로 표시한다.
- **순위 변화 `rankChange`**: 직전 스냅샷 순위 − 현재 순위. **양수가 상승.** 직전 스냅샷에 없었으면 `null` → 화면은 "NEW"로 표시한다 (`ChangeIndicator`). 모델 필드 이름은 `RankingPosition.changeAmount`다.
- **시각**: `"2026-12-04T15:00:00"`처럼 **KST, 오프셋 없음**. 브라우저가 로컬 시간으로 파싱하므로 KST 환경에서는 그대로 맞다. 변환하지 않고 모델에 그대로 넘긴다.
- **스냅샷**: 집계 한 번(현재 1일 1회)의 결과. `snapshotAt`은 어느 집계의 결과인지이며, 스냅샷이 없으면 `null`이다. 모델에서도 `string | null`로 받는다.
- **뱃지 6종** (`BadgeType`, `src/models/keyword.ts`): `TREND_NEW`, `POTENTIAL_NEW`, `TREND_REENTER`, `POTENTIAL_REENTER`, `RISING`, `STEADY`. 목록·상세 응답에서는 문자열 배열(`["RISING"]`)로 온다. 표시는 `BadgeChip`과 `src/components/badgeMeta.ts`가 맡는다.
- **로그인 없음**: 백엔드 ADR-0001 8번에 따라 인증·사용자·내 관심 카테고리 API가 없다. 모든 API는 GET이고 인증 헤더가 없다.

---

## 4. 진행 상황과 확정된 결정

### 끝난 것

| PR | 내용 |
|---|---|
| #9 (머지됨) | 응답 래퍼 처리, `ApiError` 정리, 개발 서버 프록시, Vercel rewrite, react-router 보안 업데이트 |
| #10 (머지됨) | 공통 선행 작업 (이 문서 추가): 플레이스홀더(예시 응답) 기능 제거, auth·user·Zustand 제거, 뱃지 6종 반영, 점수 변환 함수 `toUnitScore`, 공용 `toTrendPoint`의 0~100 → 0~1 변환, 에러 메시지 대체 처리, GET 전용 HTTP Client |
| #11 (머지됨) | 작업 C: 랭킹 모듈을 백엔드 응답에 맞춤 |
| #12 (머지됨) | 작업 A: 메인 추천 검색어·상세검색 백엔드 연결 |
| #13 (머지됨) | 작업 B: 키워드 상세 백엔드 연결 |
| 작업 D PR | 이전 공용 DTO·mapper·모델(`KeywordDto`, `BadgeDto`, `RankingPositionDto`, `RelatedKeywordDto`, `toKeyword` 등, `Badge`, `RelatedKeyword`) 삭제, `getBadges`·`useKeywordBadges` 제거, `src/mocks/`·`docs/API-doc-v1.csv`·`docs/DB-Schema.md` 삭제 |

### 남은 것

6절의 작업은 모두 끝났다. 남은 것은 8절 미결 사항(백엔드 확인 필요)이다.

**지금 `main`의 상태**: 화면 3개(메인, 상세검색, 키워드 상세)가 백엔드에 연결돼 있다. 키워드 상세 그래프는 trend-index의 실측(실선)과 예측(점선)을 함께 그린다. 연관어·카테고리는 데이터가 없어 빈 상태로 보인다.

### 확정된 결정 (임의로 바꾸지 않는다)

| 주제 | 결정 |
|---|---|
| 점수 스케일 | 모델은 0~1 유지. mapper에서 `toUnitScore()`로 변환 |
| 백엔드에 없는 필드 | 화면에서 **제거**한다: 대표 연관어의 연관도 변화량(`relevanceChange`), 연관어 순위 등락(`changeAmount`), 대표 연관어 링크(백엔드가 `keywordId`를 주지 않음 → 텍스트로만 표시) |
| 범위 | 기존 화면 3개를 백엔드에 연결한다. **상세검색 필터 UI 확장(카테고리, 점수 범위, 급상승만, 기간, 최신순)과 랭킹 화면 신규 제작은 범위 밖** |
| 플레이스홀더 | 제거했다. 백엔드에 없는 기능은 에러 상태로 보인다 |
| 랭킹 모듈 (`src/api/ranking`) | 화면에서 쓰지 않게 되지만 DTO·mapper·api는 백엔드 형태로 맞춰 둔다 (나중에 랭킹 화면용) |
| 뱃지 색 | 트렌드 계열 빨강, 포텐셜 계열 보라. 랭킹 구분이 없는 `RISING`·`STEADY`는 트렌드 색 |
| 메인 추천 검색어 | 명세대로 `/keywords/recommended`를 쓴다 (지금은 `/rankings/trend` 상위 10개를 쓰고 있음) |

---

## 5. 엔드포인트별 명세와 연결점

기준 URL은 `/api/v1`. 아래 응답 예시는 `details` 안쪽만 적었고, 2026-12-06 EC2 실제 응답이다.

### 한눈에 보기

| # | 엔드포인트 | 백엔드 | 데이터 (12-06) | 프론트 화면 | 작업 |
|---|---|---|---|---|---|
| 1 | `GET /keywords/recommended` | 완료 | 4건 | 메인 추천 검색어 | A (완료) |
| 2 | `GET /keywords/search` | 완료 | 5건 | 상세검색 | A (완료) |
| 3 | `GET /keywords/{id}` | 완료 | 있음 | 키워드 상세 상단 | B (완료) |
| 4 | `GET /keywords/{id}/trend-index` | 완료 (12-07) | 있음 (예측은 일부 키워드) | 키워드 상세 그래프 | B (완료), 예측 표시 (완료) |
| 5 | `GET /keywords/{id}/relations` | 완료 | **전부 빈 배열** | 키워드 상세 연관어 순위 | B (완료) |
| 6 | `GET /keywords/{id}/relation-graph` | 완료 | **엣지 없음** | 키워드 상세 연관어 그래프 | B (완료) |
| 7 | `GET /keywords/{id}/badges` | 완료 | 있음 | (쓰는 화면 없음) | 구현 안 함 (D에서 인터페이스 제거) |
| 8 | `GET /rankings/trend` | 완료 | 4건 | (화면 없음) | C (완료) |
| 9 | `GET /rankings/rising` | 완료 | 2건 | (화면 없음) | C (완료) |
| 10 | `GET /rankings/potential` | 완료 | 1건, 오래됨 | (화면 없음) | C (완료) |
| 11 | `GET /categories` | 완료 | **빈 배열** | (쓰는 화면 없음) | 구현 안 함 |

---

### 5.1 `GET /keywords/recommended` (메인 추천 검색어)

TREND 최신 스냅샷의 1위부터 `limit`개. 거르는 규칙은 없다.

| 파라미터 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `limit` | int | 10 | 1~100. 범위 밖이면 400 |

```json
{
  "snapshotAt": "2026-12-04T15:00:00",
  "keywords": [
    { "keywordId": 36, "keywordName": "솔크", "trendScore": 47.04, "rankPosition": 1 },
    { "keywordId": 34, "keywordName": "7호선 헬스남", "trendScore": 38.24, "rankPosition": 2 }
  ]
}
```

스냅샷이 없으면 `snapshotAt: null`, `keywords: []`.

**프론트 연결점 (작업 A)**

| 위치 | 현재 | 할 일 |
|---|---|---|
| `src/api/keyword/dto.ts` | `RecommendedKeywordsResponseDto = KeywordDto[]` | 위 형태로 수정 |
| `src/api/keyword/api.ts` | `getRecommended`가 인터페이스에만 있음 (`Omit`으로 제외) | 구현 (`limit` 전달) |
| `src/api/keyword/hooks.ts` | `useRecommendedKeywords` 인터페이스만 | 구현 |
| `src/pages/HomePage.tsx` | `useRanking('TREND')` 상위 10개 | `useRecommendedKeywords()`로 교체. `TrendKeywordMarquee`는 `Keyword[]`(id, name)를 받는다 |

---

### 5.2 `GET /keywords/search` (상세검색)

검색 대상은 최신 TREND·POTENTIAL·RISING 스냅샷 중 하나 이상에 든 키워드다.

| 파라미터 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `q` | string | - | 검색어. 앞뒤 공백·대소문자 무시. 이름에 포함된 키워드 + 이름이 정확히 같은 키워드의 연관어 |
| `categoryId` | long | - | 카테고리 하나. 없는 id면 404 |
| `badgeType` | BadgeType | - | 여러 개면 하나라도 가진 키워드. 콤마(`TREND_NEW,RISING`) 또는 같은 키 반복 둘 다 된다 |
| `period` | `7D`/`30D`/`90D` | **`7D`** | `trendLine` 기간. 키워드를 거르지 않는다 |
| `trendMin`, `trendMax` | int 0~100 | 0, 100 | 트렌드 지수 범위. 0~100 전체면 트렌드 랭킹 밖 키워드도 포함. 하한 > 상한이면 400 + details |
| `potentialMin`, `potentialMax` | int 0~100 | 0, 100 | Potential 점수 범위 |
| `risingOnly` | boolean | false | 최신 RISING 스냅샷에 든 키워드만 |
| `sort` | `TREND`/`POTENTIAL`/`LATEST` | `TREND` | 트렌드 지수순 / Potential 점수순 / 최초 수집 최근순. 값이 없는 키워드는 맨 뒤 |
| `page` | int | 0 | 0부터 |
| `size` | int | 20 | 1~100 |

```json
{
  "snapshotAt": "2026-12-04T15:00:00",
  "page": 0, "size": 20, "totalElements": 5, "totalPages": 1,
  "items": [
    {
      "keywordId": 36, "keywordName": "솔크",
      "categories": [],
      "relatedKeywords": [],
      "badges": ["RISING"],
      "trend": { "rankPosition": 1, "rankChange": 1, "trendScore": 47.04 },
      "potential": null,
      "trendLine": [
        { "measuredAt": "2026-11-27T15:00:00", "trendScore": 23.31 },
        { "measuredAt": "2026-12-04T15:00:00", "trendScore": 47.04 }
      ]
    }
  ]
}
```

- `categories`, `relatedKeywords`는 **이름 문자열 배열**이다 (연관어는 연관도 높은 순 최대 4개, id·연관도 없음).
- `potential`은 `{ rankPosition, rankChange, score }` (필드명이 `score`).

**프론트 연결점 (작업 A)**

| 위치 | 현재 → 할 일 |
|---|---|
| `models/keyword.ts` `KeywordSearchInput` | `query`, `categoryIds[]`, `minTrendScore` 등 → 화면이 쓰는 것만 백엔드에 맞춘다 (`query`, `badgeTypes`, `sort`, `page`, `size`). 필터 UI 확장은 범위 밖이므로 쓰지 않는 필드는 두지 않는다 |
| `models/keyword.ts` `KeywordSearchSort` | `'TREND_RANK' \| 'POTENTIAL_RANK'` → `'TREND' \| 'POTENTIAL'` (`LATEST`는 UI 없음). 화면 라벨("트렌드 랭킹 순" 등)은 그대로 둬도 된다 |
| `models/keyword.ts` `KeywordSearchItem` | `badges: Badge[]` → `BadgeType[]`, `relatedKeywords: RelatedKeyword[]` → `string[]` |
| `models/keyword.ts` `KeywordSearchResult` | `snapshotAt: string` → `string \| null`, `totalCount`는 `totalElements`에서 |
| `api/keyword/dto.ts` | `KeywordSearchParamsDto`, `KeywordSearchItemDto`, `KeywordSearchResponseDto`를 위 형태로 |
| `api/keyword/api.ts` `search` | 모델 입력 → 쿼리(`query`→`q`, `badgeTypes`→`badgeType`). **`period: '30D'`를 보낸다** (표 머리가 "추이 · 최근 30일", 백엔드 기본은 7D) |
| `api/keyword/mapper.ts` `toKeywordSearchResult` | `trend`/`potential` → `RankingPosition { rank: rankPosition, changeAmount: rankChange }`, `trendLine` → `recentTrend` (`toTrendPoint` 사용) |
| `pages/SearchPage.tsx` | 뱃지 `badge.badgeType` → `badge`(문자열), 연관어 `related.keyword.name` → 문자열, URL 쿼리의 `sort` 값, `snapshotAt`이 `null`이면 업데이트 일시 숨김 |

---

### 5.3 `GET /keywords/{keywordId}` (키워드 상세 상단)

랭킹에 없는 키워드도 200이며, 데이터가 없는 필드는 `null`. 키워드가 없으면 404.

```json
{
  "keywordId": 36, "keywordName": "솔크",
  "categories": [],
  "badges": ["RISING"],
  "searchScore": 47.04,
  "searchScoreChange": 7.88,
  "trend": { "rankPosition": 1, "rankChange": 1 },
  "potential": null,
  "topRelation": null,
  "snapshotAt": "2026-12-04T15:00:00"
}
```

- `categories`: 카테고리 **이름** 배열.
- `searchScore`: 최신 TREND 스냅샷의 트렌드 지수(0~100). TREND 랭킹 밖이면 `null`.
- `searchScoreChange`: 직전 TREND 스냅샷 대비 지수 차이(0~100 스케일). 직전 스냅샷에 없었거나 `searchScore`가 `null`이면 `null`.
- `topRelation`: `{ keywordName, relevanceScore }` (연관도 1위). **`keywordId`가 없다.** 연관어가 없으면 `null`.

**프론트 연결점 (작업 B)**

| 위치 | 현재 → 할 일 |
|---|---|
| `models/keyword.ts` `KeywordDetail` | `categories: Category[]` → `string[]`, `badges: Badge[]` → `BadgeType[]`, `trendScore: number` → `searchScore: number \| null` + `searchScoreChange: number \| null` (둘 다 0~1), `snapshotAt` 추가 여부는 화면에 쓰면 추가 |
| `models/keyword.ts` `TopRelatedKeyword` | `keyword: Keyword` + `relevanceChange` → `name: string` + `relevanceScore` (`RelatedKeyword`를 상속하지 않게 정리) |
| `api/keyword/dto.ts`, `mapper.ts` `toKeywordDetail` | 위 응답 형태로. `trend`/`potential` → `RankingPosition` |
| `pages/KeywordDetailPage.tsx` 상단 카드 | 카테고리 칩은 이름으로 (key도 이름) |
| `pages/KeywordDetailPage.tsx` "연관어 1등" 카드 | `Link` → 텍스트, 연관도 옆 `ChangeIndicator`(변화량) 제거 |
| `pages/KeywordDetailPage.tsx` 그래프 카드 머리 "검색 지수" | 지금은 trend-index `history`의 마지막 값과 첫 값 차이로 계산 → **`detail.searchScore`, `searchScoreChange`로 바꾼다** (trend-index가 없어도 보이도록). 스크린리더 문구 "(최근 30일 대비)" → "(직전 집계 대비)" |

---

### 5.4 `GET /keywords/{keywordId}/trend-index` (트렌드 지수 그래프)

백엔드 `develop` `a300d81`(`KeywordTrendIndexController`)에서 구현됐다. 아래는 2026-12-07 EC2 실제 응답이다.

| 파라미터 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `period` | `7D`/`14D`/`30D`/`90D` | `14D` | 조회 기간. 그 밖의 값은 400 |
| `forecast` | boolean | true | 예측치 포함 여부. `false`면 `forecast: []` |

`/keywords/36/trend-index?period=30D` (가운데 실측 14개와 예측 5개 생략):

```json
{
  "keywordId": 36, "keywordName": "솔크", "period": "30D",
  "history": [
    { "measuredAt": "2026-11-18T15:00:00", "trendScore": 19.58, "changeRate": null },
    { "measuredAt": "2026-11-19T15:00:00", "trendScore": 19.24, "changeRate": -1.74 },
    { "measuredAt": "2026-12-04T15:00:00", "trendScore": 47.04, "changeRate": 20.12 }
  ],
  "forecast": [
    { "measuredAt": "2026-12-05T15:00:00", "trendScore": 48.79 },
    { "measuredAt": "2026-12-11T15:00:00", "trendScore": 46.9 }
  ]
}
```

- `history`: 키워드의 **가장 최근 측정 시각**부터 거꾸로 period일 (오늘 기준이 아니다. 예: id 1은 11-15에서 끝남). 측정 시각 오름차순, 하루 1점. `changeRate`는 `null`일 수 있다
- `forecast`: 최신 배치의 예측, 예측 대상 시각 오름차순. 최신 배치에 그 키워드 예측이 없으면 `[]` (이전 배치 예측을 쓰지 않음)
- 키워드가 없으면 404 "해당 키워드를 찾을 수 없습니다."

**프론트 연결점 (작업 B)**: `TrendIndexResponseDto`를 명세 형태로 맞추고(`changeRate`는 화면에서 쓰지 않으면 DTO에만 둔다), `getTrendIndex`에서 `period: '30D'`를 보낸다 (카드에 "최근 30일" 표시). `TrendIndexChart`는 `points`(실측)와 `forecast`(예측) 모두 `TrendPoint[]`(0~1)로 받아 실측은 실선, 예측은 같은 색 점선으로 그린다.

---

### 5.5 `GET /keywords/{keywordId}/relations` (연관어 순위)

| 파라미터 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `sort` | `DESC`/`ASC` | DESC | 연관도 정렬 |
| `limit` | int | 20 | 1~100 |

```json
{
  "keywordId": 40, "keywordName": "두바이 초콜릿",
  "relations": [
    { "rank": 1, "relatedKeywordId": 77, "relatedKeywordName": "피스타치오", "relevanceScore": 98.0 }
  ]
}
```

(예시는 노션 명세. **현재 DB는 모든 키워드의 연관어가 비어 있다.**)

**프론트 연결점 (작업 B)**: `KeywordRelationsResponseDto`를 위 형태(객체 안의 `relations`)로, `RelatedKeywordRanking`에서 `changeAmount` 제거, `getRelations`에 `limit: 10`(화면의 `RELATED_RANKING_COUNT`)을 보낸다. 화면에서 등락 열과 "등락 · 최근 30일" 문구를 제거한다.

---

### 5.6 `GET /keywords/{keywordId}/relation-graph` (연관어 그래프)

| 파라미터 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `depth` | int | 3 | 펼칠 단계 수 (1~3) |
| `limit` | int | 20 | 1단계 노드 수 (1~100) |
| `childLimit` | int | 5 | 2·3단계에서 노드마다 펼칠 연관어 수 (1~10) |

범위 밖 값은 400, 없는 키워드는 404.

```json
{
  "nodes": [
    { "keywordId": 40, "keywordName": "두바이 초콜릿", "root": true, "depth": 0 },
    { "keywordId": 77, "keywordName": "피스타치오", "root": false, "depth": 1 },
    { "keywordId": 91, "keywordName": "피스타치오 크림", "root": false, "depth": 2 }
  ],
  "edges": [
    { "source": 40, "target": 77, "relevanceScore": 98.0 },
    { "source": 77, "target": 91, "relevanceScore": 87.2 },
    { "source": 77, "target": 40, "relevanceScore": 80.0 }
  ]
}
```

- `nodes`: 기준 키워드(`root: true`, `depth: 0`)가 맨 앞, 그 뒤는 `depth` 오름차순(같은 단계는 발견 순). 같은 키워드는 한 번만 나오고 처음 발견된 가장 얕은 단계의 `depth`를 갖는다.
- `edges`: 탐색 순서. 이미 있는 노드로 가는 관계와 기준 키워드로 되돌아가는 관계도 들어 있다.
- 연관어가 없으면 `nodes`에 기준 키워드 하나, `edges: []`.

**프론트 연결점 (작업 B)**: mapper에서 `nodes` → `RelationGraphNode { id, name, depth }`, `edges` → `RelationGraphEdge { sourceKeywordId: source, targetKeywordId: target, relevanceScore: toUnitScore(...) }`. 키워드 상세 화면은 `depth=3&limit=6&childLimit=4`(노드 최대 1 + 6 + 24 + 96 = 127개)로 요청하고, `RelationGraph` 컴포넌트는 **트리 선만** 그린다: 기준 키워드가 아닌 노드마다 `edges`를 앞에서부터 보며 `target`이 그 노드이고 `source`의 `depth`가 한 단계 얕은 첫 엣지의 `source`가 부모이며, 그 엣지의 연관도를 노드 연관도로 쓴다. 나머지 엣지는 그리지 않는다. 엣지가 없으면 화면은 "연관어 데이터가 없습니다.".

---

### 5.7 `GET /keywords/{keywordId}/badges` (뱃지 조회) — 쓰는 화면 없음

```json
{
  "keywordId": 36,
  "badges": [
    { "badgeType": "RISING", "badgeName": "급상승", "rankingType": "RISING", "rankPosition": 2, "awardedAt": "2026-12-04T15:00:00" }
  ]
}
```

키워드 상세 응답(5.3)에 `badges`가 이미 있어서 화면은 이 API가 필요 없다. **구현하지 않는다.** `KeywordApi.getBadges`, `useKeywordBadges`, 모델 `Badge`는 작업 D에서 지웠다.

---

### 5.8 `GET /rankings/trend` · `/rankings/rising` · `/rankings/potential` (랭킹) — 화면 없음

| 파라미터 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `categoryId` | long | - | 그 카테고리 키워드만 남기고 순위는 그대로 |
| `period` | `7D`/`30D`/`90D` | `30D` | `trendLine` 기간 |
| `page` | int | 0 | |
| `size` | int | 100 | 1~100 |

```json
{
  "rankingType": "TREND",
  "snapshotAt": "2026-12-04T15:00:00",
  "page": 0, "size": 100, "totalElements": 4,
  "items": [
    {
      "rankPosition": 1, "rankChange": 1,
      "keywordId": 36, "keywordName": "솔크",
      "trendScore": 47.04,
      "badges": ["RISING"],
      "trendLine": [ { "measuredAt": "2026-11-27T15:00:00", "trendScore": 23.31 } ]
    }
  ]
}
```

- `rising`만 항목에 `changeAmount`가 더 있다 (예: `12.26`). 값은 0~100 스케일의 지수 변화량으로 보인다 (키워드 36: 47.04 − 39.16 = 7.88 = `changeAmount` = 상세의 `searchScoreChange`). 백엔드 설명은 "지수/순위 변화량, 환산하지 않음"이라 8절에서 확인 필요.
- `potential`의 `trendScore`는 Potential 점수다.
- 스냅샷이 없으면 `snapshotAt: null`, `items: []`.

**프론트 연결점 (작업 C)**

| 위치 | 현재 → 할 일 |
|---|---|
| `models/ranking.ts` | `RankingItem`에 `badges: BadgeType[]` 추가, `Ranking.snapshotAt` → `string \| null`, 페이지 정보(`page`, `size`, `totalElements`) 추가. Rising의 `changeAmount`는 `RankingPosition.changeAmount`(순위 변화)와 이름이 겹치므로 `scoreChange` 같은 다른 이름으로, `toUnitScore` 적용 |
| `api/ranking/dto.ts` | 위 형태로. **`keyword/dto.ts`에서는 `TrendPointDto`만 import한다** (`KeywordDto`, `RankingPositionDto`는 작업 D에서 지워질 수 있음) |
| `api/ranking/mapper.ts` | `keywordMapper.toTrendPoint`만 재사용하고 나머지는 인라인으로 |
| `api/ranking/api.ts` | `getRanking(type, input?)`에 `categoryId`, `period`, `page`, `size` 전달 |
| `api/ranking/hooks.ts` | 입력을 queryKey에 포함 |

화면은 만들지 않는다. `HomePage`가 `useRanking`을 쓰지 않게 되는 것은 작업 A가 한다.

---

### 5.9 `GET /categories` — 쓰는 화면 없음

```json
{ "categories": [ { "categoryId": 1, "name": "음식" } ] }
```

현재 DB는 빈 배열. 상세검색 카테고리 필터가 범위 밖이라 **구현하지 않는다.** `src/api/category`에는 인터페이스와 `CategoryDto { id, name }`(이전 가정, 백엔드는 `categoryId`)만 있다 (8절 8번).

---

## 6. 병렬 작업 분할

```
(완료) 공통 선행 작업 ─┬─ 작업 A: 메인 + 상세검색   ─┐
                       ├─ 작업 B: 키워드 상세       ─┼─ 작업 D: 정리
                       └─ 작업 C: 랭킹 모듈         ─┘
```

A·B·C는 `main`(공통 선행 작업 머지 후)에서 각자 워크트리·브랜치를 만들어 동시에 진행한다. D는 A·B·C가 모두 머지된 뒤에 한다.

### 공통으로 바꾸지 않는 것 (A·B·C 모두)

- `src/lib/http.ts`, `src/api/client.ts`, `src/api/common/*`
- `src/models/keyword.ts`의 `Keyword`, `TrendPoint`, `RankingPosition`, `BadgeType`
- `src/api/keyword/dto.ts`의 `TrendPointDto`, `src/api/keyword/mapper.ts`의 `toTrendPoint`
- `src/components/badgeMeta.ts`, `BadgeChip.tsx`, `RankingPositionLabel.tsx`, `ChangeIndicator.tsx`, `Sparkline.tsx`
- 이전 공용 DTO·mapper(`KeywordDto`, `RankingPositionDto`, `BadgeDto`, `RelatedKeywordDto`, `toKeyword`, `toBadge`, `toRankingPosition`, `toRelatedKeyword`)와 모델 `Badge`, `RelatedKeyword`: **쓰지 않게 돼도 지우지 않는다.** 다른 작업이 아직 쓸 수 있다. 작업 D가 지운다.
- `src/mocks/*`: 쓰이지 않는 MSW용 타입이다. 컴파일만 깨지지 않게 둔다. (작업 D에서 삭제됨)

### 작업 A: 메인 추천 검색어 + 상세검색

- 엔드포인트: 5.1, 5.2
- 고치는 파일: `src/pages/HomePage.tsx`, `src/pages/SearchPage.tsx`, `src/components/TrendKeywordMarquee.tsx`(필요하면), `src/api/keyword/{dto,mapper,api,hooks}.ts`의 **recommended·search 부분**, `src/models/keyword.ts`의 **`KeywordSearch*` 타입**
- 완료 기준
  - [ ] 메인 추천 검색어 띠에 EC2의 추천 키워드가 순위 순으로 나오고, 누르면 `/keywords/{id}`로 간다
  - [ ] 상세검색에 검색어·뱃지 필터·정렬(트렌드/포텐셜)이 백엔드 결과로 반영된다 (예: 검색어 `솔크`, 뱃지 `RISING`)
  - [ ] 표의 순위·변동, 뱃지, 연관어(있으면), 스파크라인(30일)이 맞게 나오고, 업데이트 일시가 `snapshotAt`으로 표시된다
  - [ ] 결과 없음, 로딩, 에러 상태가 그대로 동작한다
  - [ ] lint, build 통과

### 작업 B: 키워드 상세

- 엔드포인트: 5.3, 5.4, 5.5, 5.6
- 고치는 파일: `src/pages/KeywordDetailPage.tsx`, `src/components/{TrendIndexChart,RelationGraph}.tsx`(필요하면), `src/api/keyword/{dto,mapper,api,hooks}.ts`의 **detail·trend-index·relations·relation-graph 부분**, `src/models/keyword.ts`의 **`KeywordDetail`, `TopRelatedKeyword`, `RelatedKeywordRanking`, `TrendIndex`, `RelationGraph*`**
- 완료 기준
  - [ ] `/keywords/36`: 키워드명 "솔크", `RISING` 뱃지, TREND 1위(▲1), POTENTIAL "-", 검색 지수 47 (+8 정도), 연관어 1등 "연관어 데이터가 없습니다."
  - [ ] `/keywords/32`: `TREND_REENTER`·`RISING` 뱃지, TREND 순위 변동 "NEW"
  - [ ] `/keywords/1`: 랭킹 밖 키워드라 순위 "-", 검색 지수 없음, 에러 없이 표시
  - [ ] `/keywords/999999`: "키워드를 찾을 수 없습니다" 화면
  - [ ] 트렌드 지수 그래프: "추이를 불러오지 못했습니다." (백엔드 미구현, 정상)
  - [ ] 연관어 그래프·순위: "연관어 데이터가 없습니다." (현재 데이터, 정상). 등락 표시와 연관도 변화량이 화면에서 사라졌다
  - [ ] lint, build 통과

### 작업 C: 랭킹 모듈

- 엔드포인트: 5.8
- 고치는 파일: `src/api/ranking/*`, `src/models/ranking.ts`
- 완료 기준
  - [ ] 세 랭킹의 DTO·mapper·api·hooks가 백엔드 응답 형태와 맞는다
  - [ ] 개발 서버 브라우저 콘솔에서 확인: `const { rankingApi } = await import('/src/api/ranking/api.ts'); await rankingApi.getRanking('RISING')` → 항목 2개, 점수가 0~1
  - [ ] lint, build 통과 (화면은 만들지 않는다)

### 작업 D: 정리 (A·B·C 머지 후) — 완료

- 쓰이지 않게 된 이전 공용 DTO·mapper·모델 삭제 (`KeywordDto`, `RankingPositionDto`, `BadgeDto`, `RelatedKeywordDto`, `TopRelatedKeywordDto`, `RecommendedKeywordsResponseDto`의 이전 형태, `toKeyword`, `toBadge`, `toRankingPosition`, `toRelatedKeyword`, 모델 `Badge`, `RelatedKeyword` 등. 참조를 확인하고 지운다)
- `KeywordApi.getBadges`, `useKeywordBadges` 처리 (5.7)
- `src/mocks/` 처리 여부, `docs/API-doc-v1.csv`·`docs/DB-Schema.md` 처리 여부는 **사람에게 묻는다** → 셋 다 삭제하기로 함
- `TopRelatedKeywordDto`는 작업 B가 새 형태(`keywordName`, `relevanceScore`)로 바꿔 상세 응답에서 쓰므로 남긴다
- 이 문서의 4절(진행 상황)과 5절 "한눈에 보기" 갱신

### 충돌 줄이기

- A와 B는 `src/api/keyword/{dto,mapper,api,hooks}.ts`와 `src/models/keyword.ts`를 함께 고친다. **자기 타입·함수 블록만 고치고, 다른 블록의 순서·포맷을 바꾸지 않는다.** 새 코드는 자기 블록 근처에 둔다.
- 먼저 머지된 쪽이 있으면, 나중 쪽은 `main`을 받아 rebase하고 충돌은 양쪽을 모두 살리는 방향으로 푼다.
- 권장 머지 순서: C → A → B.

---

## 7. 확인 방법과 테스트 데이터

### API 직접 호출

```bash
curl -s "http://3.34.140.255/api/v1/keywords/recommended?limit=3"
curl -s "http://3.34.140.255/api/v1/keywords/search?q=솔크&period=30D"
curl -s "http://3.34.140.255/api/v1/keywords/36"
```

### 화면 확인

1. `.env.development.local`에 `API_PROXY_TARGET=http://3.34.140.255`
2. `npm run dev` → http://localhost:5173
3. 브라우저 개발자 도구 Network에서 `/api/v1/...` 응답 확인. TanStack Query Devtools(화면 구석 아이콘)에서 매핑된 모델 확인

### 테스트 데이터 (2026-12-06 기준, 매일 집계로 바뀔 수 있음)

| keywordId | 이름 | 특징 |
|---|---|---|
| 36 | 솔크 | TREND 1위(▲1), RISING 2위, 뱃지 `RISING`, 검색 지수 47.04 (+7.88) |
| 34 | 7호선 헬스남 | TREND 2위(▲1), 뱃지 없음 |
| 32 | BAD 챌린지 | TREND 3위(NEW), RISING 1위, 뱃지 `TREND_REENTER`·`RISING` |
| 20 | my next relationship | POTENTIAL 1위 (스냅샷 2026-11-15, 점수 0, trendLine 없음) |
| 1 | 체포하겠어 | 랭킹 밖. 상세는 200이고 대부분 null |
| 999999 | - | 404 |

- 키워드 id는 1~45가 있다. TREND·RISING 스냅샷은 `2026-12-04T15:00:00`.
- **비어 있는 데이터**: 카테고리, 모든 키워드의 연관어. 화면은 빈 상태 문구가 나오면 정상이다.

---

## 8. 미결 사항 (백엔드 확인 필요)

작업 중 이 항목에 걸리면 임의로 정하지 말고 사람에게 알린다.

| # | 내용 | 영향 |
|---|---|---|
| 1 | **해결됨 (12-07)**: `trend-index` 구현 완료. `period`는 `7D/14D/30D/90D`(기본 `14D`) | 그래프에 실측·예측 표시 |
| 2 | 키워드 상세 `topRelation`에 `keywordId`가 없음 | 연관어 1등을 링크로 못 만듦 (지금 결정: 텍스트) |
| 3 | 연관어·카테고리 데이터가 없음 | 연관어 화면은 빈 상태로만 확인 가능 |
| 4 | POTENTIAL 스냅샷이 2026-11-15에 멈춰 있고 점수 0, trendLine 없음 | 포텐셜 순위·점수가 사실상 비어 보임 |
| 5 | Rising `changeAmount`의 정확한 의미·스케일 ("지수/순위 변화량, 환산하지 않음") | 작업 C 모델 이름·변환 |
| 6 | 뱃지 이름: 급상승·신규 진입 외에는 백엔드도 임시 값 | `badgeMeta.ts` 라벨 |
| 7 | EC2 IP가 고정이 아님 | IP가 바뀌면 `vercel.json` 수정 |
| 8 | `src/api/category`의 `CategoryDto`가 이전 가정(`{ id, name }[]`). 백엔드는 `{ categories: [{ categoryId, name }] }` | 카테고리 화면을 만들 때 DTO·mapper부터 맞춘다 |
