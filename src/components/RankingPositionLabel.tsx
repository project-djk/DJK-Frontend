import ChangeIndicator from '@/components/ChangeIndicator'
import type { RankingPosition } from '@/models/keyword'

interface RankingPositionLabelProps {
  position: RankingPosition | null
  /** md: 표 안 (상세검색), lg: 카드 강조 (키워드 상세) */
  size?: 'md' | 'lg'
}

/** 순위와 직전 스냅샷 대비 변동. 순위권 밖이면 '-' */
export default function RankingPositionLabel({ position, size = 'md' }: RankingPositionLabelProps) {
  if (!position) return <span className="text-sm text-zinc-400">-</span>

  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className={`font-bold ${size === 'lg' ? 'text-2xl' : 'text-lg'}`}>
        {position.rank}
        <span className="ml-0.5 text-[11px] font-medium text-zinc-500">위</span>
      </span>
      <ChangeIndicator value={position.changeAmount} />
    </span>
  )
}
