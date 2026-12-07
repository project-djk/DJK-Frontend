# 작업: 홈 추천 검색어 타일 클릭 수정

먼저 [`AGENTS.md`](../../AGENTS.md)의 작업 규칙을 읽는다. 이 작업은 백엔드 연결과 무관하다.

## 요구사항

홈 화면(`/`)의 추천 검색어 타일(키워드 칩)을 **어느 것을 눌러도** 그 키워드의 상세 페이지(`/keywords/{id}`)로 이동해야 한다.

## 현재 상태와 원인 (2026-12-07 확인)

- 타일은 `src/components/TrendKeywordMarquee.tsx`에 있고, 이미 `<Link to={`/keywords/${keyword.id}`}>`다. 링크 주소는 맞다.
- 끊김 없는 흐름을 위해 같은 목록(`<ul>`)을 두 번 이어 붙이고, **뒤 목록에 `inert`를 걸었다.** `inert` 요소는 포커스뿐 아니라 **클릭(포인터 이벤트)도 받지 않는다.**
- 트랙이 `translateX(-50%) → 0`으로 움직여서 화면에 보이는 타일의 상당수(측정 시 절반 이상일 때가 많음)가 뒤 목록이다. 그 타일을 누르면 클릭이 부모 `div`로 빠져 아무 일도 일어나지 않는다.
- 개발 서버에서 `document.elementFromPoint`로 확인함: 앞 목록 타일은 `link`, 뒤 목록 타일은 `DIV`가 잡힌다.

## 할 일

뒤 목록도 클릭되게 하되, `inert`가 하던 나머지 역할은 유지한다.

- 뒤 목록 `<ul>`의 `inert`를 없앤다.
- 대신 스크린리더가 같은 목록을 두 번 읽지 않도록 뒤 목록 `<ul>`에 `aria-hidden`을 건다.
- 키보드 Tab이 같은 키워드를 두 번 지나가지 않도록 뒤 목록의 `<Link>`에 `tabIndex={-1}`을 준다.
- 컴포넌트 doc 주석의 "(뒤 목록은 inert)"를 바뀐 방식에 맞게 고친다.
- 그 밖의 것(애니메이션, 스타일, '동작 줄이기' 처리, `HomePage.tsx`)은 바꾸지 않는다. 다른 방법이 더 낫다고 판단되면 바꾸기 전에 사람에게 묻는다.

## 고치는 파일

- `src/components/TrendKeywordMarquee.tsx`만

## 완료 기준

- [ ] 홈에서 흐르는 타일 중 **뒤 목록 타일을 눌러도** 해당 `/keywords/{id}`로 이동한다
- [ ] 개발 서버 콘솔에서 아래 코드를 몇 번 실행해도 화면 안 타일이 모두 `link`로 나온다 (`DIV`가 없어야 함)

  ```js
  const sec = document.querySelector('section[aria-label="추천 검색어"]')
  const box = sec.getBoundingClientRect()
  ;[...sec.querySelectorAll('a')]
    .map((a) => ({ a, r: a.getBoundingClientRect() }))
    .filter(({ r }) => r.left + r.width / 2 > box.left && r.left + r.width / 2 < box.right)
    .map(({ a, r }) => `${a.textContent}→${document.elementFromPoint(r.left + r.width / 2, box.top + box.height / 2)?.closest('a') ? 'link' : 'DIV'}`)
  ```

- [ ] Tab 키로 이동하면 각 키워드에 **한 번씩만** 포커스가 간다
- [ ] 마우스를 올리면 멈추는 동작, '동작 줄이기' 설정에서 가로 스크롤로 보이는 동작이 그대로다
- [ ] `npm run lint -- --deny-warnings`, `npm run build` 통과

## 확인 방법

1. 저장소 루트에 `.env.development.local` 생성 (커밋하지 않음): `API_PROXY_TARGET=http://3.34.140.255`
2. `npm ci`, `npm run dev` → http://localhost:5173 (5173이 쓰이고 있으면 다음 포트로 뜬다)
3. 추천 검색어는 EC2 TREND 랭킹 상위 키워드다 (2026-12-07 기준 4개: 솔크, 7호선 헬스남, BAD 챌린지, MZ사위)

## PR

- 브랜치 예: `fix/home-marquee-click`
- 커밋 예: `fix: 홈 추천 검색어 타일이 일부 클릭되지 않는 문제 수정`
- PR을 열면 Preview URL이 댓글로 달린다. Preview에서도 완료 기준 첫 항목을 확인한다.
