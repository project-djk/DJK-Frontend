# 작업: 연관어 그래프를 최대 깊이 3으로 확장

먼저 [`AGENTS.md`](../../AGENTS.md)의 작업 규칙을 읽는다. 이 작업은 키워드 상세 화면(`/keywords/:keywordId`)의 "키워드 연관어 그래프" 카드만 다룬다. 옆의 "키워드 연관어 순위" 카드(`/relations`, 깊이 1)는 바꾸지 않는다.

## 요구사항

연관어 그래프를 **기준 키워드 → 연관어(1단계) → 그 연관어의 연관어(2단계) → 3단계**까지 펼친 트리 모양으로 그린다. 기준 키워드가 가운데에 있고, 단계가 깊어질수록 바깥에 작게 놓인다.

사람이 정한 것 (바꾸지 않는다):

| 항목 | 결정 |
|---|---|
| 요청 파라미터 | `depth=3`, `limit=6`, `childLimit=2` (노드 최대 1 + 6 + 12 + 24 = 43개) |
| 선 | **트리 선만** 그린다. 각 노드는 자기를 처음 발견한 부모와만 잇는다. 나머지 엣지(되돌아가는 관계, 가로지르는 관계)는 그리지 않는다 |
| 깊이 표시 | **깊을수록 작게**(글자·여백), **색은 가지별**: 1단계 노드마다 색을 하나씩 주고, 그 아래 2·3단계는 같은 색을 단계가 깊을수록 연하게 |
| 카드 크기 | 배치(연관어 순위 카드 옆)는 그대로, 그래프 **높이만 360px → 480px** |

## 백엔드 명세 (개발 완료, EC2 배포됨)

노션: "키워드 연관어 그래프" https://app.notion.com/p/kuclubunion/e29991323bb782e8bda801a27aa91b2e (로그인 없이 브라우저로 열림). 백엔드 `develop` `667289b`, ADR-0009.

`GET /api/v1/keywords/{keywordId}/relation-graph`

| 파라미터 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `depth` | int | 3 | 펼칠 단계 수 (1~3) |
| `limit` | int | 20 | 1단계 노드 수 (1~100) |
| `childLimit` | int | 5 | 2·3단계에서 노드마다 펼칠 연관어 수 (1~10) |

범위 밖 값은 400 "잘못된 요청 파라미터입니다.", 없는 키워드는 404.

```json
{
  "nodes": [
    { "keywordId": 40, "keywordName": "두바이 초콜릿", "root": true, "depth": 0 },
    { "keywordId": 77, "keywordName": "피스타치오", "root": false, "depth": 1 },
    { "keywordId": 52, "keywordName": "카다이프", "root": false, "depth": 1 },
    { "keywordId": 91, "keywordName": "피스타치오 크림", "root": false, "depth": 2 },
    { "keywordId": 105, "keywordName": "쫀득쿠키", "root": false, "depth": 3 }
  ],
  "edges": [
    { "source": 40, "target": 77, "relevanceScore": 98.0 },
    { "source": 40, "target": 52, "relevanceScore": 91.5 },
    { "source": 77, "target": 91, "relevanceScore": 87.2 },
    { "source": 77, "target": 40, "relevanceScore": 80.0 },
    { "source": 52, "target": 77, "relevanceScore": 76.4 },
    { "source": 91, "target": 105, "relevanceScore": 64.3 }
  ]
}
```

명세의 그래프 구성 규칙 중 이 작업에 필요한 것:

- 같은 키워드는 `nodes`에 한 번만 나오고, **처음 발견된 가장 얕은 단계**의 `depth`를 갖는다.
- `nodes`: 기준 키워드(`root: true`, `depth: 0`)가 맨 앞, 그 뒤는 `depth` 오름차순, 같은 단계 안에서는 발견 순서.
- `edges`: **탐색 순서**대로다. 이미 있는 노드로 가는 관계와 기준 키워드로 되돌아가는 관계도 들어 있다 (예시의 `77 → 40`, `52 → 77`).
- 연관어가 없으면 `nodes`에 기준 키워드 하나, `edges: []`.
- `relevanceScore`는 0~100 (mapper에서 `toUnitScore`로 0~1).

**트리 부모 고르는 법**: 기준 키워드가 아닌 노드마다, `edges`를 앞에서부터 보며 `target`이 그 노드이고 `source`의 `depth`가 (그 노드 `depth` − 1)인 **첫 엣지**의 `source`가 부모다. 탐색 순서상 항상 하나 있다. 이 엣지의 `relevanceScore`를 그 노드의 연관도로 쓴다.

## 현재 상태 (2026-12-08 확인)

- `useKeywordRelationGraph(keywordId)`를 파라미터 없이 부른다. 백엔드 기본값이 바뀌어서 **지금도 깊이 3 데이터(기본 limit 20, childLimit 5)를 받는다.** 그런데 `RelationGraph`가 모든 노드를 기준 키워드와 직선으로 잇고 크기를 기준 키워드와의 연관도로만 정해서, 깊이 1 그래프처럼 보인다.
- `RelationGraphNodeDto`, mapper, 모델에 `depth`가 없다. 모델 `RelationGraph.nodes`는 `Keyword[]`(`id`, `name`)다.
- `RelationGraph.tsx`는 d3-force로 한 번 배치를 계산한다 (가상 좌표 640×360, 가로로 1.6배 늘림, 기준 키워드 가운데 고정, 연관어 노드는 `Link`로 상세 이동, 색은 `NODE_COLORS` 8색 순서대로).

### 지금 데이터로 본 그래프 크기 (`depth=3&limit=6&childLimit=2`)

| keywordId | 이름 | 노드 (단계 0/1/2/3) | 엣지 |
|---|---|---|---|
| 37 | 아일릿 | 15 (1/5/5/4) | 25 |
| 50 | 에스파 | 13 (1/5/3/4) | 21 |
| 72 | 맛집·술집 추천 | 7 (1/4/1/1) | 14 |
| 56 | 오오티디 | 6 (1/1/2/2) | 6 |
| 236 | 솔크 | 1 (연관어 없음) | 0 |

지금 DB에는 키워드당 연관어가 최대 5개라 `limit=6`이어도 1단계는 5개 이하다. 이름은 최대 18자 정도까지 있다.

## 할 일

### 1. 데이터 계층 (그래프 부분만)

- `src/api/keyword/dto.ts`: `RelationGraphParamsDto`에 `depth?`, `childLimit?` 추가. `RelationGraphNodeDto`에 `depth: number` 추가. 그래프 관련 주석을 새 명세(엣지에 되돌아가는 관계 포함, 순서 규칙)에 맞게 고친다.
- `src/models/keyword.ts`: `RelationGraphInput`에 `depth?`, `childLimit?` 추가. 노드 타입을 `Keyword`에 `depth`를 더한 타입(예: `RelationGraphNode`)으로 바꾸고 `RelationGraph.nodes`에 쓴다. `Keyword` 자체는 바꾸지 않는다.
- `src/api/keyword/mapper.ts`의 `toRelationGraph`: `depth`를 옮긴다.
- `src/api/keyword/api.ts`의 `getRelationGraph`는 이미 입력을 그대로 쿼리로 보내므로 바꿀 필요가 없을 것이다. 바꿔야 하면 이 함수만.
- **`src/api/keyword/hooks.ts`는 고치지 않는다** (무한 스크롤 작업과 겹친다. 아래 "병렬 작업"). 훅은 입력을 queryKey에 이미 넣고 있다.

### 2. `src/pages/KeywordDetailPage.tsx` (그래프 카드 부분만)

- `useKeywordRelationGraph(keywordId, { depth: 3, limit: 6, childLimit: 2 })`로 부른다. 값은 파일 상단 상수로 둔다 (기존 `RELATED_RANKING_COUNT`처럼).
- 도움말(`CircleHelp`의 `<title>`) 문구를 새 그래프에 맞게 고친다. 예: "가운데 키워드에서 연관어를 3단계까지 펼친 그래프입니다. 가운데에 가까울수록 더 직접적인 연관어입니다."
- 빈 상태("연관어 데이터가 없습니다." = `edges.length === 0`)와 로딩·에러 문구는 그대로 둔다.

### 3. `src/components/RelationGraph.tsx`

- **선**: 위 "트리 부모 고르는 법"으로 노드마다 부모를 정하고 부모 → 자식 선만 그린다. 지금처럼 기준 키워드에서 모든 노드로 긋지 않는다.
- **배치**: 기준 키워드 가운데 고정. 단계가 깊을수록 가운데에서 멀리, 자식은 부모 근처에 모이게 한다. d3-force를 계속 쓰되 link는 트리 선만 넣는다 (단계별 반지름을 주는 `forceRadial` 등 방법은 자유). 노드끼리 겹치지 않고, 모든 노드가 카드 안에 들어와야 한다. 새 라이브러리는 추가하지 않는다.
- **크기**: 기준 키워드 > 1단계 > 2단계 > 3단계 순으로 글자 크기와 여백이 작아진다. 같은 단계 안에서 연관도로 조금 차이를 두는 것은 자유.
- **색**: 1단계 노드는 지금처럼 `NODE_COLORS`를 순서대로 쓴다. 2·3단계 노드는 자기가 속한 1단계 조상의 색을 물려받되 단계가 깊을수록 연하게 한다 (예: 같은 색의 투명도·밝기 단계). 글자는 모든 단계에서 배경과 **대비 4.5:1 이상**이 되게 한다 (연한 배경이면 어두운 글자). 선 색은 지금처럼 회색이어도 되고 가지 색을 연하게 써도 된다.
- **높이**: 그래프 높이(`HEIGHT`)를 480으로. 연관어 순위 카드는 같은 줄이라 함께 늘어나는데 그대로 둔다.
- **접근성**: 연관어 노드 `Link`의 `aria-label`에 이름, 단계, 부모 이름, 연관도를 넣는다. 예: "피스타치오 크림, 2단계, 피스타치오의 연관어, 연관도 87". 기준 키워드는 지금처럼 링크가 아니다.
- 노드를 누르면 해당 키워드 상세로 이동하는 동작은 그대로.
- 컴포넌트 doc 주석을 새 동작에 맞게 고친다.

### 4. `docs/backend-integration.md`

- 5.6절을 새 명세(파라미터 3개, `depth` 필드, 엣지 규칙)와 이 화면의 사용 방식(`depth=3&limit=6&childLimit=2`, 트리 선만)으로 고친다. 다른 절은 바꾸지 않는다.

## 고치는 파일

- `src/api/keyword/dto.ts` (relation-graph 블록)
- `src/models/keyword.ts` (`RelationGraph*` 블록)
- `src/api/keyword/mapper.ts` (`toRelationGraph`)
- `src/api/keyword/api.ts` (필요하면 `getRelationGraph`만)
- `src/pages/KeywordDetailPage.tsx` (그래프 카드와 훅 호출)
- `src/components/RelationGraph.tsx`
- `docs/backend-integration.md` (5.6절)

이 밖의 파일(특히 `hooks.ts`, `SearchPage.tsx`)을 고쳐야 하면 멈추고 사람에게 묻는다.

## 병렬 작업

[무한 스크롤 작업](search-infinite-scroll.md)과 **동시에 진행해도 된다.** 무한 스크롤은 `src/api/keyword/hooks.ts`와 `src/pages/SearchPage.tsx`만 고치고, 이 작업은 두 파일을 건드리지 않는다. 둘 다 `main`에서 각자 브랜치를 만들고, 먼저 머지된 쪽이 있으면 나중 쪽은 `main`을 받아 rebase한다 (겹치는 파일이 없어 충돌은 없을 것이다).

## 완료 기준

데이터는 매일 15:00 집계로 바뀔 수 있다. 숫자가 다르면 `curl -s "http://3.34.140.255/api/v1/keywords/37/relation-graph?depth=3&limit=6&childLimit=2"` 응답을 기준으로 확인한다.

- [ ] 개발자 도구 Network: 그래프 요청이 `relation-graph?depth=3&limit=6&childLimit=2`다
- [ ] `/keywords/37`: 노드 15개(아일릿 + 1단계 5 + 2단계 5 + 3단계 4), 선 14개(노드 수 − 1). 되돌아가는 선이 없다
- [ ] 각 2·3단계 노드는 부모 근처에 있고, 부모와 같은 계열의 더 연한 색이다. 1단계보다 작다
- [ ] 노드끼리 겹치지 않고 카드 밖으로 나가지 않는다. 창 너비를 줄여도 마찬가지
- [ ] `/keywords/50`(13개), `/keywords/72`(7개), `/keywords/56`(6개)도 같은 규칙으로 그려진다
- [ ] `/keywords/236`: "연관어 데이터가 없습니다."
- [ ] 노드를 누르면 그 키워드 상세로 이동하고, 이동한 페이지에서도 그래프가 그 키워드를 가운데로 다시 그려진다
- [ ] 스크린리더용 `aria-label`에 단계와 부모가 들어 있다. 모든 노드 글자 대비가 4.5:1 이상이다
- [ ] 연관어 순위 카드는 지금과 같다 (요청 `relations?limit=10`)
- [ ] `npm run lint -- --deny-warnings`, `npm run build` 통과

## 확인 방법

1. 저장소 루트에 `.env.development.local` 생성 (커밋하지 않음): `API_PROXY_TARGET=http://3.34.140.255`
2. `npm ci`, `npm run dev` → http://localhost:5173/keywords/37 (5173이 쓰이고 있으면 다음 포트로 뜬다)

## PR

- 브랜치 예: `feat/relation-graph-depth`
- 커밋 예: `feat: 연관어 그래프를 깊이 3까지 펼쳐 표시`
- PR을 열면 Preview URL이 댓글로 달린다. PR 본문에 `/keywords/37` 그래프 스크린샷을 넣는다.
