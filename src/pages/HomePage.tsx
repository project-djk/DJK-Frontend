import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useRanking } from '@/api/ranking/hooks'
import TrendKeywordMarquee from '@/components/TrendKeywordMarquee'

/** 추천 검색어로 노출할 트렌드 랭킹 상위 개수 */
const RECOMMENDED_KEYWORD_COUNT = 10

export default function HomePage() {
  const navigate = useNavigate()
  const { data: ranking } = useRanking('TREND')
  const keywords =
    ranking?.items.slice(0, RECOMMENDED_KEYWORD_COUNT).map((item) => item.keyword) ?? []

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = String(new FormData(event.currentTarget).get('query') ?? '').trim()
    if (query) navigate(`/search?query=${encodeURIComponent(query)}`)
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 pb-16">
      <img src="/logo.png" alt="" className="size-12" />
      <h1 className="mt-6 text-2xl font-bold">트렌드 검색하기</h1>
      <p className="mt-1 text-xs font-medium text-zinc-500">찾아보고 싶은 트렌드를 검색하세요</p>

      <div className="mt-7 flex w-full justify-center">
        <TrendKeywordMarquee keywords={keywords} />
      </div>

      <form role="search" onSubmit={handleSubmit} className="mt-8 w-full max-w-[360px]">
        <input
          type="search"
          name="query"
          placeholder="Search..."
          aria-label="트렌드 검색어"
          className="h-14 w-full rounded-md border border-zinc-300 px-4 text-base outline-none placeholder:text-zinc-400 focus:border-zinc-900"
        />
      </form>
    </div>
  )
}
