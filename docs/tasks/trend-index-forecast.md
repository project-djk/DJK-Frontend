# 작업: 트렌드 지수 그래프에 예측치 표시

먼저 [`AGENTS.md`](../../AGENTS.md)의 작업 규칙을 읽는다. 이 작업은 키워드 상세 화면(`/keywords/:keywordId`)의 "그래프 · 트렌드 추이" 카드만 다룬다.

## 요구사항

트렌드 지수 그래프에 실측값(history)과 함께 **예측치(forecast)를 그린다.**

- 예측선은 실측선과 **같은 색의 점선**으로 그리고, 실측선의 마지막 점에서 이어지게 한다.
- 예측 구간에는 면(그라데이션)을 채우지 않는다.
- 실측과 예측의 경계(실측 마지막 점)에 세로 점선 보조선을 긋고, 그 위쪽에 작은 글씨로 "예측"을 표시한다.

기간 선택(7D/14D/30D/90D)은 **이번 범위가 아니다.** 카드의 "최근 30일" 표시와 `period: '30D'` 요청은 그대로 둔다.

## 현재 상태 (2026-12-07 확인)

- 백엔드 `GET /keywords/{id}/trend-index`가 구현됐다 (백엔드 `develop` `a300d81`, `KeywordTrendIndexController`). 프론트는 이미 연결돼 있어 **실측선은 지금도 나온다** (`/keywords/36`에서 확인).
- 예측치는 API·mapper·모델(`TrendIndex.forecast`)까지 들어와 있지만 **화면에서 쓰지 않는다.** `KeywordDetailPage.tsx`가 `<TrendIndexChart points={history} />`만 넘긴다.
- `src/api/keyword/dto.ts`의 trend-index 주석에 "노션 명세, 백엔드 미구현"이 남아 있고, `TrendIndexHistoryPointDto.changeRate`가 `number`로 적혀 있다 (실제로는 `null`이 온다).

### 백엔드 응답 (details 안쪽)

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

- 파라미터: `period` = `7D`/`14D`/`30D`/`90D` (기본 `14D`, 그 밖의 값은 400), `forecast` = boolean (기본 `true`, `false`면 `forecast: []`)
- `history`: 키워드의 **가장 최근 측정 시각**부터 거꾸로 period일. 오늘 기준이 아니다 (예: id 1은 11-15에서 끝남). 측정 시각 오름차순. 하루 1점
- `forecast`: 최신 배치의 예측, 예측 대상 시각 오름차순. 최신 배치에 그 키워드 예측이 없으면 `[]` (이전 배치 예측을 쓰지 않음)
- 점수는 0~100. 프론트 mapper가 `toUnitScore`로 0~1로 바꾼다 (이미 됨)
- 키워드가 없으면 404 "해당 키워드를 찾을 수 없습니다."

## 할 일

### 1. `src/components/TrendIndexChart.tsx`

- prop에 `forecast: TrendPoint[]`를 추가한다 (생략하면 `[]`). 기존 `points`는 실측값 그대로다.
- x축은 실측과 예측을 이어 붙인 하나의 시간 축이다 (하루 1점이라 index 간격 그대로 써도 된다).
- y축 범위(`niceDomain`)는 실측과 예측 값을 모두 넣어 계산한다.
- 선 색(초록=상승, 빨강=하락)은 지금처럼 **실측 첫 값과 마지막 값**으로만 정한다. 예측선도 같은 색이다.
- 실측: 지금의 실선 + 면 채우기 그대로. 예측: 실측 마지막 점에서 시작하는 점선(`strokeDasharray`), 면 채우기 없음.
- 경계: 실측 마지막 점의 x에 세로 점선 보조선 + 위쪽에 "예측" 글씨 (작고 연한 회색, 기존 축 글씨 스타일 참고).
- 툴팁·방향키·포인터 이동은 예측 점까지 포함한다. 예측 점의 툴팁에는 날짜 옆이나 아래에 "예측"을 표시한다.
- 포커스했을 때의 기본 위치와 아무것도 가리키지 않을 때의 점(동그라미)은 지금처럼 **실측 마지막 점**이다.
- x축 날짜 눈금은 합친 축 기준으로 계산하되, 첫 날짜와 마지막(예측 마지막) 날짜가 보이게 한다. 글자가 겹치지 않는지 확인한다.
- 화면 낭독기용 표(`sr-only`)에 예측 행도 넣고, 예측인지 구분되게 한다 (예: 열 추가 또는 날짜 뒤 "(예측)").
- `aria-label`에 예측 일수도 넣는다 (예: "최근 17일 트렌드 지수와 7일 예측 그래프. …").
- 실측이 2개 미만이면 지금처럼 "추이 데이터가 없습니다."를 보여준다 (예측만 있어도 그리지 않는다).
- **예측이 없으면(`[]`) 지금 화면과 똑같아야 한다.**
- 컴포넌트 doc 주석을 바뀐 내용에 맞게 고친다.

### 2. `src/pages/KeywordDetailPage.tsx`

- `TrendIndexChart`에 `forecast={trendIndex.data.forecast}`를 넘긴다. 그 밖의 화면 코드는 바꾸지 않는다.

### 3. `src/api/keyword/dto.ts` (주석·타입만)

- trend-index 관련 주석의 "노션 명세, 백엔드 미구현"을 지운다.
- `TrendIndexHistoryPointDto.changeRate`를 `number | null`로 고친다 (화면에서 쓰지 않는 것은 그대로).
- `TrendIndexParamsDto.period`, mapper, api, hooks, 모델은 바꾸지 않는다.

### 4. `docs/backend-integration.md`

- 4절 "지금 `main`의 상태", 5절 "한눈에 보기" 4번 행, 5.4절 제목·파라미터 표, 8절 1번을 구현된 상태(위 "백엔드 응답")에 맞게 고친다. 다른 절은 바꾸지 않는다.

## 고치는 파일

- `src/components/TrendIndexChart.tsx`
- `src/pages/KeywordDetailPage.tsx` (prop 한 줄)
- `src/api/keyword/dto.ts` (trend-index 주석·`changeRate` 타입)
- `docs/backend-integration.md` (trend-index 관련 부분)

이 밖의 파일을 고쳐야 하면 멈추고 사람에게 묻는다.

## 완료 기준

- [ ] `/keywords/36`: 실측 실선(11.18~12.04) 뒤로 같은 색 점선 예측선(12.05~12.11)이 이어지고, 경계에 세로 보조선과 "예측"이 보인다
- [ ] 예측 점에 마우스를 올리거나 방향키로 이동하면 툴팁에 값·날짜와 "예측"이 나온다. 실측 점 툴팁은 지금과 같다
- [ ] 그래프에 포커스하면 실측 마지막 점(12.04)에서 시작한다
- [ ] `/keywords/32`: 실측 11개 + 예측 7개가 같은 방식으로 그려진다
- [ ] `/keywords/1`: 예측이 없다 (`forecast: []`). 그래프가 이전과 똑같다 (11.15에서 끝남)
- [ ] `/keywords/20`: 실측이 없다. "추이 데이터가 없습니다."
- [ ] 창 너비를 줄여도 x축 날짜가 겹치지 않는다
- [ ] `npm run lint -- --deny-warnings`, `npm run build` 통과

데이터는 매일 15:00 집계로 바뀔 수 있다. 위 숫자가 다르면 API 응답(`curl -s "http://3.34.140.255/api/v1/keywords/36/trend-index?period=30D"`)을 기준으로 확인한다.

## 확인 방법

1. 저장소 루트에 `.env.development.local` 생성 (커밋하지 않음): `API_PROXY_TARGET=http://3.34.140.255`
2. `npm ci`, `npm run dev` → http://localhost:5173/keywords/36 (5173이 쓰이고 있으면 다음 포트로 뜬다)

## PR

- 브랜치 예: `feat/trend-index-forecast`
- 커밋 예: `feat: 트렌드 지수 그래프에 예측치 표시`
- PR을 열면 Preview URL이 댓글로 달린다. PR 본문에 예측선이 보이는 스크린샷을 넣는다.
