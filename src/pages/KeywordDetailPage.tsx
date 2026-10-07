import { CalendarDays, CircleHelp, TrendingDown, TrendingUp, Trophy } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import {
  useKeywordDetail,
  useKeywordRelationGraph,
  useKeywordRelations,
  useKeywordTrendIndex,
} from '@/api/keyword/hooks'
import BadgeChip from '@/components/BadgeChip'
import ChangeIndicator from '@/components/ChangeIndicator'
import RankingPositionLabel from '@/components/RankingPositionLabel'
import RelationGraph from '@/components/RelationGraph'
import TrendIndexChart from '@/components/TrendIndexChart'
import type { KeywordErrorCode } from '@/models/keyword'

/** 연관어 순위 카드에 보여줄 개수 */
const RELATED_RANKING_COUNT = 10

const toScore = (value: number) => Math.round(value * 100)

function Card({ className = '', children }: { className?: string; children: ReactNode }) {
  return <section className={`rounded-xl border border-zinc-200 bg-white ${className}`}>{children}</section>
}

function StatusMessage({ children }: { children: ReactNode }) {
  return <p className="py-10 text-center text-sm text-zinc-500">{children}</p>
}

export function Component() {
  const keywordId = Number(useParams().keywordId)
  const detail = useKeywordDetail(keywordId)
  const trendIndex = useKeywordTrendIndex(keywordId)
  const relations = useKeywordRelations(keywordId)
  const relationGraph = useKeywordRelationGraph(keywordId)

  if (detail.error?.code === ('KEYWORD_NOT_FOUND' satisfies KeywordErrorCode)) {
    return (
      <div className="mx-auto w-full max-w-7xl space-y-3 px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">키워드를 찾을 수 없습니다</h1>
        <Link to="/search" className="text-sm text-zinc-500 hover:text-zinc-900 hover:underline">
          상세검색으로
        </Link>
      </div>
    )
  }

  const history = trendIndex.data?.history ?? []
  const latestScore = history.length > 0 ? toScore(history.at(-1)!.trendScore) : null
  const scoreChange = history.length > 1 ? latestScore! - toScore(history[0].trendScore) : null
  const top = detail.data?.topRelatedKeyword

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-4">
      <div className="grid gap-4 lg:grid-cols-[5fr_3fr]">
        <Card className="px-6 py-5">
          {!detail.data ? (
            <StatusMessage>{detail.isError ? '키워드 정보를 불러오지 못했습니다.' : '불러오는 중…'}</StatusMessage>
          ) : (
            <>
              <div className="flex items-center gap-2">
                {detail.data.categories.map((category) => (
                  <span
                    key={category.id}
                    className="rounded-full border border-zinc-200 px-2 py-0.5 text-[11px] font-medium text-zinc-600"
                  >
                    {category.name}
                  </span>
                ))}
                <span className="text-[11px] text-zinc-400">키워드 정보</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <h1 className="mr-1 text-[28px] font-bold">{detail.data.keyword.name}</h1>
                {detail.data.badges.map((badge) => (
                  <BadgeChip key={badge.badgeType} type={badge.badgeType} />
                ))}
              </div>
              <div className="mt-5 grid grid-cols-2 border-t border-zinc-200 pt-4">
                <div>
                  <p className="text-[10px] font-semibold tracking-wide text-zinc-500">TREND RANKING</p>
                  <div className="mt-1">
                    <RankingPositionLabel position={detail.data.trendRanking} size="lg" />
                  </div>
                </div>
                <div className="border-l border-zinc-200 pl-5">
                  <p className="text-[10px] font-semibold tracking-wide text-zinc-500">
                    POTENTIAL TREND RANKING
                  </p>
                  <div className="mt-1">
                    <RankingPositionLabel position={detail.data.potentialRanking} size="lg" />
                  </div>
                </div>
              </div>
            </>
          )}
        </Card>

        <Card className="flex flex-col px-6 py-5">
          <p className="flex items-center gap-2 text-[11px] font-semibold text-zinc-500">
            <span className="grid size-5 place-items-center rounded-md bg-zinc-100">
              <Trophy aria-hidden className="size-3" />
            </span>
            연관어 1등
          </p>
          {!detail.data ? (
            <StatusMessage>{detail.isError ? '불러오지 못했습니다.' : '불러오는 중…'}</StatusMessage>
          ) : !top ? (
            <StatusMessage>연관어 데이터가 없습니다.</StatusMessage>
          ) : (
            <>
              <Link
                to={`/keywords/${top.keyword.id}`}
                className="mt-3 self-start text-[34px] leading-tight font-bold hover:underline"
              >
                {top.keyword.name}
              </Link>
              <p className="mt-1 text-xs text-zinc-500">가장 연관도 높은 단어</p>
              <div className="mt-auto flex items-center justify-between border-t border-zinc-200 pt-4">
                <span className="text-xs text-zinc-500">연관도</span>
                <span className="flex items-baseline gap-1.5">
                  <span className="text-xl font-bold">{toScore(top.relevanceScore)}</span>
                  {top.relevanceChange !== null && (
                    <ChangeIndicator value={toScore(top.relevanceChange)} />
                  )}
                </span>
              </div>
            </>
          )}
        </Card>
      </div>

      <Card className="px-6 py-5">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-bold">그래프 · 트렌드 추이</h2>
            {latestScore !== null && (
              <p className="mt-2 flex items-baseline gap-2">
                <span className="text-xs text-zinc-500">검색 지수</span>
                <span className="text-2xl font-bold">{latestScore}</span>
                {scoreChange !== null && (
                  <span
                    className={`flex items-center gap-1 text-xs font-bold ${scoreChange >= 0 ? 'text-green-600' : 'text-red-500'}`}
                  >
                    {scoreChange >= 0 ? (
                      <TrendingUp aria-hidden className="size-3.5" />
                    ) : (
                      <TrendingDown aria-hidden className="size-3.5" />
                    )}
                    {scoreChange >= 0 ? '+' : '-'} {Math.abs(scoreChange)}
                    <span className="sr-only">(최근 30일 대비)</span>
                  </span>
                )}
              </p>
            )}
          </div>
          <span className="flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] text-zinc-500">
            <CalendarDays aria-hidden className="size-3" />
            최근 30일
          </span>
        </div>
        <div className="mt-4">
          {trendIndex.data ? (
            <TrendIndexChart points={history} />
          ) : (
            <StatusMessage>
              {trendIndex.isError ? '추이를 불러오지 못했습니다.' : '불러오는 중…'}
            </StatusMessage>
          )}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[4fr_3fr]">
        <Card className="px-5 py-5">
          <h2 className="flex items-center gap-1.5 font-bold">
            키워드 연관어 그래프
            <CircleHelp
              aria-label="도움말"
              className="size-4 text-zinc-400"
              strokeWidth={1.75}
            >
              <title>
                가운데 키워드와 함께 많이 언급되는 연관어입니다. 원이 크고 가까울수록 연관도가 높습니다.
              </title>
            </CircleHelp>
          </h2>
          <div className="mt-3">
            {!relationGraph.data ? (
              <StatusMessage>
                {relationGraph.isError ? '그래프를 불러오지 못했습니다.' : '불러오는 중…'}
              </StatusMessage>
            ) : relationGraph.data.edges.length === 0 ? (
              <StatusMessage>연관어 데이터가 없습니다.</StatusMessage>
            ) : (
              <RelationGraph graph={relationGraph.data} centerKeywordId={keywordId} />
            )}
          </div>
        </Card>

        <Card className="py-5">
          <div className="flex items-center justify-between px-5">
            <h2 className="font-bold">키워드 연관어 순위</h2>
            <span className="text-[11px] text-zinc-400">등락 · 최근 30일</span>
          </div>
          {!relations.data ? (
            <StatusMessage>
              {relations.isError ? '연관어를 불러오지 못했습니다.' : '불러오는 중…'}
            </StatusMessage>
          ) : relations.data.length === 0 ? (
            <StatusMessage>연관어 데이터가 없습니다.</StatusMessage>
          ) : (
            <ol className="mt-3 border-t border-zinc-200">
              {relations.data.slice(0, RELATED_RANKING_COUNT).map((related, index) => (
                <li key={related.keyword.id} className="border-b border-zinc-100">
                  <Link
                    to={`/keywords/${related.keyword.id}`}
                    className="flex h-8 items-center gap-3 px-5 hover:bg-zinc-50"
                  >
                    <span
                      className={`w-5 text-center text-xs font-bold tabular-nums ${index < 3 ? 'text-zinc-900' : 'text-zinc-400'}`}
                    >
                      {index + 1}
                    </span>
                    <span className="relative flex h-5 flex-1 items-center">
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 rounded-r-[4px] bg-zinc-100"
                        style={{ width: `${toScore(related.relevanceScore)}%` }}
                      />
                      <span className="relative pl-2 text-xs font-semibold">{related.keyword.name}</span>
                      <span className="sr-only">, 연관도 {toScore(related.relevanceScore)}</span>
                    </span>
                    <span className="w-8 text-right">
                      <ChangeIndicator value={related.changeAmount} />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  )
}
