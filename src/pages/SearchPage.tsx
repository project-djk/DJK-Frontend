import { ChevronLeft, ChevronRight, Clock, Search } from 'lucide-react'
import { useEffect, useRef, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useKeywordSearch } from '@/api/keyword/hooks'
import BadgeChip from '@/components/BadgeChip'
import { BADGE_TYPES } from '@/components/badgeMeta'
import Dropdown from '@/components/Dropdown'
import RankingPositionLabel from '@/components/RankingPositionLabel'
import Sparkline from '@/components/Sparkline'
import type { BadgeType, KeywordSearchSort } from '@/models/keyword'

const SORT_LABELS: Record<KeywordSearchSort, string> = {
  TREND: '트렌드 랭킹',
  POTENTIAL: '포텐셜 트렌드 랭킹',
}

interface SearchFilters {
  query: string
  badgeTypes: BadgeType[]
  sort: KeywordSearchSort
  /** 기준 날짜 YYYY-MM-DD. 없으면 최신 */
  date?: string
}

/** 'YYYY-MM-DD' 형식이고 달력에 있는 날짜인지. 시간대와 무관하게 연·월·일만 비교한다. */
function isValidDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const [year, month, day] = match.slice(1).map(Number) as [number, number, number]
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  )
}

/** URL 쿼리 → 검색 조건. 알 수 없는 값은 무시하고 뱃지는 BADGE_TYPES 순서로 맞춘다. */
function readFilters(params: URLSearchParams): SearchFilters {
  const badgeParams = params.getAll('badgeTypes')
  const date = params.get('date')
  return {
    query: params.get('query')?.trim() ?? '',
    badgeTypes: BADGE_TYPES.filter((type) => badgeParams.includes(type)),
    sort: params.get('sort') === 'POTENTIAL' ? 'POTENTIAL' : 'TREND',
    date: date && isValidDate(date) ? date : undefined,
  }
}

/** 검색 조건 → URL 쿼리. 기본값(빈 검색어, 트렌드 랭킹 순, 최신 날짜)은 생략한다. */
function toSearchParams({ query, badgeTypes, sort, date }: SearchFilters) {
  const params = new URLSearchParams()
  if (query) params.set('query', query)
  for (const type of badgeTypes) params.append('badgeTypes', type)
  if (sort !== 'TREND') params.set('sort', sort)
  if (date) params.set('date', date)
  return params
}

/** '2026-12-09' → '2026.12.09' */
function formatDate(date: string) {
  return date.replaceAll('-', '.')
}

/** '2026.10.06 00:00' (로컬 시간) */
function formatDateTime(iso: string) {
  const date = new Date(iso)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function Component() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = readFilters(searchParams)
  const {
    data,
    isPending,
    isError,
    isPlaceholderData,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useKeywordSearch({
    query: filters.query || undefined,
    badgeTypes: filters.badgeTypes,
    sort: filters.sort,
    date: filters.date,
  })
  const firstPage = data?.pages[0]
  const items = data?.pages.flatMap((page) => page.items) ?? []
  // 날짜는 문자열로만 다룬다. Date로 바꾸면 UTC 변환으로 KST 날짜가 밀릴 수 있다.
  const snapshotDate = firstPage?.snapshotAt?.slice(0, 10)
  const canMoveDate = firstPage !== undefined && !isPlaceholderData
  // 날짜 안내에 쓰는 요청 날짜. 이전 조건의 응답이 흐리게 남아 있는 동안에는 안내를 보이지 않는다.
  const noticeDate = firstPage && !isPlaceholderData ? filters.date : undefined

  // 표 아래 감지 요소가 보이면 다음 페이지를 부른다. 조건이 바뀔 때마다 observer를 새로 만들어
  // 감지 요소가 이미 화면 안에 있어도 이어서 부르게 한다.
  const sentinelRef = useRef<HTMLDivElement>(null)
  const canFetchNextPage = hasNextPage && !isFetching && !isFetchNextPageError
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !canFetchNextPage) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void fetchNextPage()
      },
      { rootMargin: '200px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [canFetchNextPage, fetchNextPage])

  const updateFilters = (next: Partial<SearchFilters>) =>
    setSearchParams(toSearchParams({ ...filters, ...next }))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateFilters({ query: String(new FormData(event.currentTarget).get('query') ?? '').trim() })
  }

  const toggleBadge = (type: BadgeType) =>
    updateFilters({
      badgeTypes: filters.badgeTypes.includes(type)
        ? filters.badgeTypes.filter((selected) => selected !== type)
        : [...filters.badgeTypes, type],
    })

  return (
    <div className="mx-auto w-full max-w-[1344px] px-4 py-8">
      <section className="rounded-xl border border-zinc-200 px-6 py-4">
        <form role="search" onSubmit={handleSubmit} className="flex gap-3">
          <label className="relative flex-1">
            <span className="sr-only">검색어</span>
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-zinc-400"
            />
            <input
              key={filters.query}
              type="search"
              name="query"
              defaultValue={filters.query}
              placeholder="키워드를 입력하세요"
              className="h-12 w-full rounded-lg border border-zinc-200 pr-4 pl-12 outline-none placeholder:text-zinc-400 focus:border-zinc-900"
            />
          </label>
          <button
            type="submit"
            className="flex h-12 items-center gap-2 rounded-lg bg-zinc-950 px-6 font-semibold text-white hover:bg-zinc-800"
          >
            <Search aria-hidden className="size-5" />
            검색
          </button>
        </form>

        <div className="mt-4 flex gap-2">
          <Dropdown
            label={
              <>
                뱃지
                {filters.badgeTypes.length > 0 && (
                  <span className="grid size-5 place-items-center rounded-full bg-zinc-900 text-[11px] text-white">
                    {filters.badgeTypes.length}
                  </span>
                )}
              </>
            }
          >
            {() => (
              <fieldset>
                <legend className="sr-only">뱃지 필터 (중복 선택 가능)</legend>
                <div className="grid grid-cols-2 gap-1">
                  {BADGE_TYPES.map((type) => (
                    <label
                      key={type}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-zinc-50"
                    >
                      <input
                        type="checkbox"
                        checked={filters.badgeTypes.includes(type)}
                        onChange={() => toggleBadge(type)}
                        className="size-4 accent-zinc-900"
                      />
                      <BadgeChip type={type} />
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </Dropdown>

          <Dropdown label={`${SORT_LABELS[filters.sort]} 순`}>
            {(close) => (
              <fieldset>
                <legend className="sr-only">정렬</legend>
                {(Object.keys(SORT_LABELS) as KeywordSearchSort[]).map((sort) => (
                  <label
                    key={sort}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-50"
                  >
                    <input
                      type="radio"
                      name="sort"
                      checked={filters.sort === sort}
                      onChange={() => {
                        updateFilters({ sort })
                        close()
                      }}
                      className="size-4 accent-zinc-900"
                    />
                    {SORT_LABELS[sort]} 순
                  </label>
                ))}
              </fieldset>
            )}
          </Dropdown>

          <div className="ml-auto flex h-12 items-center rounded-lg border border-zinc-200 bg-white">
            <button
              type="button"
              aria-label="이전 날짜"
              disabled={!canMoveDate || !firstPage?.prevDate}
              onClick={() => updateFilters({ date: firstPage?.prevDate ?? undefined })}
              className="grid h-full place-items-center rounded-l-lg px-3 hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <input
              type="date"
              aria-label="기준 날짜"
              value={filters.date ?? snapshotDate ?? ''}
              onChange={(event) => updateFilters({ date: event.target.value || undefined })}
              // 아이콘뿐 아니라 날짜 글자를 눌러도 달력을 연다. showPicker가 없거나 막히면 기본 동작을 둔다.
              onClick={(event) => {
                try {
                  event.currentTarget.showPicker()
                } catch {
                  // 무시
                }
              }}
              // 마우스로 누르거나 끌어도 연·월·일 칸이 선택(파란 강조)되지 않게 한다. 키보드 포커스는 그대로다.
              onMouseDown={(event) => event.preventDefault()}
              className="h-full w-[140px] cursor-pointer px-2 font-semibold select-none tabular-nums outline-none [&::-webkit-calendar-picker-indicator]:ml-1"
            />
            <button
              type="button"
              aria-label="다음 날짜"
              disabled={!canMoveDate || !firstPage?.nextDate}
              onClick={() => updateFilters({ date: firstPage?.nextDate ?? undefined })}
              className="grid h-full place-items-center rounded-r-lg px-3 hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRight aria-hidden className="size-5" />
            </button>
          </div>
        </div>
      </section>

      <div className="mt-6 flex items-end justify-between px-1">
        <h2 className="font-bold">
          {SORT_LABELS[filters.sort]}
          <span className="ml-2 text-xs font-medium text-zinc-500">총 {firstPage?.totalCount ?? 0}건</span>
        </h2>
        {firstPage?.snapshotAt && (
          <div className="text-right text-xs text-zinc-500">
            <p className="flex items-center justify-end gap-1">
              <Clock aria-hidden className="size-3.5" />
              업데이트 일시 {formatDateTime(firstPage.snapshotAt)}
            </p>
            {noticeDate && snapshotDate && noticeDate !== snapshotDate && (
              <p className="mt-1 text-amber-600">
                {formatDate(noticeDate)} 데이터가 없어 {formatDate(snapshotDate)} 기준으로 보여줍니다.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-zinc-200">
        <table className={`w-full ${isPlaceholderData ? 'opacity-60' : ''}`}>
          <thead className="bg-zinc-50 text-[10px] font-semibold tracking-wide text-zinc-500">
            <tr className="h-9">
              <th scope="col" className="w-[72px]">#</th>
              <th scope="col" className="text-left">키워드 · 연관어</th>
              <th scope="col" className="w-[120px] text-left">TREND RANKING</th>
              <th scope="col" className="w-[120px] text-left">POTENTIAL</th>
              <th scope="col" className="w-[140px] pr-5 text-right">추이 · 최근 30일</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 border-t border-zinc-200">
            {items.map((item, index) => (
              <tr
                key={item.keyword.id}
                onClick={() => navigate(`/keywords/${item.keyword.id}`)}
                className="h-20 cursor-pointer hover:bg-zinc-50"
              >
                <td className="text-center text-sm font-semibold text-zinc-400">
                  {index + 1}
                </td>
                <td className="py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      to={`/keywords/${item.keyword.id}`}
                      onClick={(event) => event.stopPropagation()}
                      className="mr-0.5 text-lg font-bold hover:underline"
                    >
                      {item.keyword.name}
                    </Link>
                    {item.badges.map((badge) => (
                      <BadgeChip key={badge} type={badge} />
                    ))}
                  </div>
                  {item.relatedKeywords.length > 0 && (
                    <p className="mt-1 text-xs text-zinc-400">
                      연관어{' '}
                      <span className="text-zinc-500">
                        {item.relatedKeywords.join(', ')}
                      </span>
                    </p>
                  )}
                </td>
                <td>
                  <RankingPositionLabel position={item.trendRanking} />
                </td>
                <td>
                  <RankingPositionLabel position={item.potentialRanking} />
                </td>
                <td className="pr-5">
                  <div className="flex justify-end">
                    <Sparkline points={item.recentTrend} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div ref={sentinelRef} aria-hidden />
        {(isPending || (isError && !isFetchNextPageError) || items.length === 0) && (
          <p className="py-16 text-center text-sm text-zinc-500">
            {isPending
              ? '불러오는 중…'
              : isError && !isFetchNextPageError
                ? '검색 결과를 불러오지 못했습니다.'
                : noticeDate && firstPage?.snapshotAt === null
                  ? '이 날짜 이전의 데이터가 없습니다.'
                  : '검색 결과가 없습니다.'}
          </p>
        )}
        {isFetchingNextPage && (
          <p role="status" className="py-16 text-center text-sm text-zinc-500">
            불러오는 중…
          </p>
        )}
        {isFetchNextPageError && !isFetchingNextPage && (
          <p role="status" className="py-16 text-center text-sm text-zinc-500">
            더 불러오지 못했습니다.{' '}
            <button
              type="button"
              onClick={() => void fetchNextPage()}
              className="font-semibold text-zinc-900 underline"
            >
              다시 시도
            </button>
          </p>
        )}
      </div>
    </div>
  )
}
