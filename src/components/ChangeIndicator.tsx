import { ChevronDown, ChevronUp } from 'lucide-react'

/** 변동 표시. 양수 = 상승(▲ 초록), 음수 = 하락(▼ 빨강), 0 = 변동 없음, null = 신규 진입(NEW) */
export default function ChangeIndicator({ value }: { value: number | null }) {
  if (value === null) {
    return (
      <span className="rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-bold text-green-600">
        NEW
      </span>
    )
  }
  if (value === 0) return <span className="text-[11px] text-zinc-400">-</span>

  const rising = value > 0
  const Icon = rising ? ChevronUp : ChevronDown
  return (
    <span
      className={`inline-flex items-center text-[11px] font-bold ${rising ? 'text-green-600' : 'text-red-500'}`}
    >
      <Icon aria-hidden className="size-3" strokeWidth={2.5} />
      <span className="sr-only">{rising ? '상승' : '하락'}</span>
      {Math.abs(value)}
    </span>
  )
}
