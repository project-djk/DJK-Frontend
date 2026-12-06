import { Anchor, RotateCcw, Sparkles, TrendingUp, type LucideIcon } from 'lucide-react'
import type { BadgeType } from '@/models/keyword'

/** 랭킹별 색. 트렌드는 빨강, 포텐셜은 보라. 랭킹 구분이 없는 RISING·STEADY는 트렌드 랭킹 기준으로 판정되므로 트렌드 색을 쓴다. */
const TREND_CLASS = 'bg-red-50 text-red-600'
const POTENTIAL_CLASS = 'bg-violet-50 text-violet-600'

/**
 * 뱃지별 표시 이름(label = 종류 + 랭킹), 마우스를 올리면 보이는 전체 이름(fullLabel), 아이콘, 색.
 * 이름은 백엔드 badgeName(신규 진입·재진입·급상승·스테디)을 따른다. 급상승·신규 진입 외에는 백엔드도 임시 값이다.
 */
const BADGE_META: Record<BadgeType, { label: string; fullLabel: string; icon: LucideIcon; className: string }> = {
  TREND_NEW: { label: '신규 진입 트렌드', fullLabel: '트렌드 랭킹 신규 진입', icon: Sparkles, className: TREND_CLASS },
  POTENTIAL_NEW: { label: '신규 진입 포텐셜', fullLabel: '포텐셜 트렌드 랭킹 신규 진입', icon: Sparkles, className: POTENTIAL_CLASS },
  TREND_REENTER: { label: '재진입 트렌드', fullLabel: '트렌드 랭킹 재진입', icon: RotateCcw, className: TREND_CLASS },
  POTENTIAL_REENTER: { label: '재진입 포텐셜', fullLabel: '포텐셜 트렌드 랭킹 재진입', icon: RotateCcw, className: POTENTIAL_CLASS },
  RISING: { label: '급상승', fullLabel: '급상승', icon: TrendingUp, className: TREND_CLASS },
  STEADY: { label: '스테디', fullLabel: '트렌드 랭킹 TOP 100 유지', icon: Anchor, className: TREND_CLASS },
}

/** 뱃지 필터 표시 순서. 2열로 놓으면 왼쪽이 트렌드, 오른쪽이 포텐셜이 된다. */
export const BADGE_TYPES: BadgeType[] = [
  'TREND_NEW',
  'POTENTIAL_NEW',
  'TREND_REENTER',
  'POTENTIAL_REENTER',
  'RISING',
  'STEADY',
]

export function getBadgeMeta(type: BadgeType) {
  return BADGE_META[type]
}
