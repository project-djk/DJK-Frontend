import { ChevronDown, ChevronUp } from 'lucide-react'
import type { RankingPosition } from '@/models/keyword'

/** 순위와 직전 스냅샷 대비 변동. 순위권 밖이면 '-' */
export default function RankingPositionLabel({ position }: { position: RankingPosition | null }) {
  if (!position) return <span className="text-sm text-zinc-400">-</span>

  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className="text-lg font-bold">
        {position.rank}
        <span className="ml-0.5 text-[11px] font-medium text-zinc-500">위</span>
      </span>
      <RankChange changeAmount={position.changeAmount} />
    </span>
  )
}

/** 양수 = 순위 상승(▲ 초록), 음수 = 하락(▼ 빨강), 0 = 변동 없음, null = 신규 진입 */
function RankChange({ changeAmount }: { changeAmount: number | null }) {
  if (changeAmount === null) return <span className="text-[11px] font-bold text-zinc-500">NEW</span>
  if (changeAmount === 0) return <span className="text-[11px] text-zinc-400">-</span>

  const rising = changeAmount > 0
  const Icon = rising ? ChevronUp : ChevronDown
  return (
    <span
      className={`inline-flex items-center text-[11px] font-bold ${rising ? 'text-green-600' : 'text-red-500'}`}
    >
      <Icon aria-hidden className="size-3" strokeWidth={2.5} />
      <span className="sr-only">{rising ? '상승' : '하락'}</span>
      {Math.abs(changeAmount)}
    </span>
  )
}
