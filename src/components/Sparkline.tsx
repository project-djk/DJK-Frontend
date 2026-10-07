import { useId } from 'react'
import type { TrendPoint } from '@/models/keyword'

const WIDTH = 92
const HEIGHT = 32
const PADDING = 3

/** 추이 미니 그래프. 마지막 값이 첫 값 이상이면 초록(상승), 아니면 빨강(하락) */
export default function Sparkline({ points }: { points: TrendPoint[] }) {
  const gradientId = useId()
  if (points.length < 2) return null

  const scores = points.map((point) => point.trendScore)
  const min = Math.min(...scores)
  const range = Math.max(...scores) - min || 1
  const coords = scores.map((score, index) => [
    PADDING + (index / (scores.length - 1)) * (WIDTH - PADDING * 2),
    PADDING + (1 - (score - min) / range) * (HEIGHT - PADDING * 2),
  ])
  const line = coords.map(([x, y]) => `${x},${y}`).join(' ')
  const [firstX] = coords[0]
  const [lastX, lastY] = coords.at(-1)!
  const rising = scores.at(-1)! >= scores[0]

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`최근 추이 ${rising ? '상승' : '하락'}`}
      className={`h-8 w-[92px] ${rising ? 'text-green-500' : 'text-red-500'}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.2" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`${firstX},${HEIGHT} ${line} ${lastX},${HEIGHT}`} fill={`url(#${gradientId})`} />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lastX} cy={lastY} r="2.5" fill="white" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}
