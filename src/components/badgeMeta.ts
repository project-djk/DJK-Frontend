import { Anchor, RotateCcw, Sparkles, Star, TrendingUp, type LucideIcon } from 'lucide-react'
import type { BadgeKind, BadgeRankingType, BadgeType } from '@/models/keyword'

/** 뱃지 종류별 이름과 아이콘. 같은 종류는 랭킹과 관계없이 같은 아이콘을 쓴다. */
const BADGE_KINDS: Record<BadgeKind, { label: string; icon: LucideIcon }> = {
  TOP100: { label: 'TOP 100', icon: Star },
  NEW: { label: 'NEW', icon: Sparkles },
  REENTER: { label: '재진입', icon: RotateCcw },
  RISING: { label: '급상승', icon: TrendingUp },
  STEADY: { label: 'Steady', icon: Anchor },
}

/** 랭킹별 이름과 색. 트렌드는 빨강, 포텐셜은 보라 */
const BADGE_RANKINGS: Record<
  BadgeRankingType,
  { label: string; fullLabel: string; className: string }
> = {
  TREND: { label: '트렌드', fullLabel: '트렌드 랭킹', className: 'bg-red-50 text-red-600' },
  POTENTIAL: {
    label: '포텐셜',
    fullLabel: '포텐셜 트렌드 랭킹',
    className: 'bg-violet-50 text-violet-600',
  },
}

/** 뱃지 필터 표시 순서. 2열로 놓으면 왼쪽이 트렌드, 오른쪽이 포텐셜이 된다. */
export const BADGE_TYPES: BadgeType[] = [
  'TREND_TOP100',
  'POTENTIAL_TOP100',
  'TREND_NEW',
  'POTENTIAL_NEW',
  'TREND_REENTER',
  'POTENTIAL_REENTER',
  'TREND_RISING',
  'POTENTIAL_RISING',
  'TREND_STEADY',
  'POTENTIAL_STEADY',
]

/** 'TREND_RISING' → 표시 이름 '급상승 트렌드', 전체 이름 '트렌드 랭킹 급상승', 아이콘, 색 */
export function getBadgeMeta(type: BadgeType) {
  const [rankingType, kindType] = type.split('_') as [BadgeRankingType, BadgeKind]
  const ranking = BADGE_RANKINGS[rankingType]
  const kind = BADGE_KINDS[kindType]
  return {
    label: `${kind.label} ${ranking.label}`,
    fullLabel: `${ranking.fullLabel} ${kind.label}`,
    icon: kind.icon,
    className: ranking.className,
  }
}
