import { Link } from 'react-router'
import type { Keyword } from '@/models/keyword'

interface TrendKeywordMarqueeProps {
  keywords: Keyword[]
}

/**
 * 키워드 칩을 좌→우로 무한 반복 이동시키는 띠.
 * 같은 목록을 두 번 이어 붙이고(뒤 목록은 클릭은 되지만 aria-hidden·tabIndex=-1로 스크린리더와 Tab에서 뺀다) 트랙을 -50% → 0으로 이동시킨다.
 * 마우스를 올리거나 포커스하면 멈추고, '동작 줄이기' 설정에서는 애니메이션 대신 가로 스크롤로 보여준다.
 */
export default function TrendKeywordMarquee({ keywords }: TrendKeywordMarqueeProps) {
  return (
    <section
      aria-label="추천 검색어"
      className="h-12 w-full max-w-[520px] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)] motion-reduce:overflow-x-auto"
    >
      {keywords.length > 0 && (
        <div className="flex w-max animate-marquee-right py-0.5 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none">
          {[false, true].map((isCopy) => (
            <ul
              key={String(isCopy)}
              aria-hidden={isCopy || undefined}
              className={`flex shrink-0 gap-4 pr-4 ${isCopy ? 'motion-reduce:hidden' : ''}`}
            >
              {keywords.map((keyword) => (
                <li key={keyword.id}>
                  <Link
                    to={`/keywords/${keyword.id}`}
                    tabIndex={isCopy ? -1 : undefined}
                    className="flex h-11 items-center rounded-full border border-zinc-300 bg-white px-7 text-xs font-bold whitespace-nowrap shadow-sm hover:bg-zinc-50"
                  >
                    {keyword.name}
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      )}
    </section>
  )
}
