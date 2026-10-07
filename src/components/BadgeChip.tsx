import { getBadgeMeta } from '@/components/badgeMeta'
import type { BadgeType } from '@/models/keyword'

export default function BadgeChip({ type }: { type: BadgeType }) {
  const { label, fullLabel, icon: Icon, className } = getBadgeMeta(type)
  return (
    <span
      title={fullLabel}
      className={`inline-flex h-5 items-center gap-1 rounded-md px-1.5 text-[11px] font-bold whitespace-nowrap ${className}`}
    >
      <Icon aria-hidden className="size-3" strokeWidth={2.5} />
      {label}
    </span>
  )
}
