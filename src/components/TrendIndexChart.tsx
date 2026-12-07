import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { TrendPoint } from '@/models/keyword'

const PLOT_HEIGHT = 180
const AXIS_HEIGHT = 24
const PADDING = { top: 8, right: 12, left: 32 }
/** 예측이 있으면 "예측" 글씨가 선·점과 겹치지 않도록 그래프 위쪽을 이만큼 더 비운다 */
const FORECAST_LABEL_HEIGHT = 14
/** x축 날짜는 마지막 날부터 5일 간격 + 첫날 */
const X_TICK_INTERVAL = 5
/** 첫날 글자와 겹치지 않도록 첫날 눈금에서 이만큼(px) 떨어진 눈금만 쓴다 */
const X_TICK_MIN_GAP = 40

/** 'MM.DD' (로컬 시간) */
function formatDay(iso: string) {
  const date = new Date(iso)
  return `${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

/** 100점 환산 값의 범위를 깔끔한 눈금 간격의 배수로 넓힌다. */
function niceDomain(values: number[]) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min
  const step = range <= 20 ? 5 : range <= 50 ? 10 : 20
  const lower = Math.max(0, Math.floor(min / step) * step)
  const upper = Math.min(100, Math.ceil(max / step) * step)
  const ticks = Array.from({ length: Math.round((upper - lower) / step) + 1 }, (_, i) => lower + i * step)
  return { lower, upper: upper === lower ? lower + step : upper, ticks }
}

/**
 * 트렌드 지수(0~1 → 100점 환산) 꺾은선 그래프. 기간 변경 없이 받은 시계열을 그대로 그린다.
 * points(실측)는 실선 + 면으로, forecast(예측)는 실측 마지막 점에서 이어지는 같은 색 점선으로 그리고
 * 둘의 경계에 세로 보조선과 "예측"을 표시한다. 실측이 2개 미만이면 예측이 있어도 그리지 않는다.
 * 마우스나 방향키로 날짜별 값(예측 포함)을 툴팁으로 보여주고, 같은 값을 화면 낭독기용 표로도 제공한다.
 * 실측 마지막 값이 첫 값 이상이면 초록(상승), 아니면 빨강(하락)
 */
export default function TrendIndexChart({
  points,
  forecast = [],
}: {
  points: TrendPoint[]
  forecast?: TrendPoint[]
}) {
  const gradientId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const hasData = points.length >= 2

  // 그래프 영역은 데이터가 있을 때만 렌더링되므로 그때 크기 측정을 연결한다.
  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [hasData])

  if (!hasData) {
    return <p className="py-16 text-center text-sm text-zinc-500">추이 데이터가 없습니다.</p>
  }

  // 실측과 예측을 이어 붙인 하나의 축 (하루 1점). 선은 원래 값으로 그리고, 화면에 보이는 숫자만 반올림한다
  const allPoints = [...points, ...forecast]
  const scores = allPoints.map((point) => point.trendScore * 100)
  const { lower, upper, ticks } = niceDomain(scores)
  const plotTop = forecast.length > 0 ? PADDING.top + FORECAST_LABEL_HEIGHT : PADDING.top
  const plotWidth = Math.max(0, width - PADDING.left - PADDING.right)
  const xAt = (index: number) => PADDING.left + (index / Math.max(1, scores.length - 1)) * plotWidth
  const yAt = (score: number) =>
    plotTop + (1 - (score - lower) / (upper - lower)) * (PLOT_HEIGHT - plotTop)

  const lastIndex = scores.length - 1
  const historyLastIndex = points.length - 1
  const toLine = (from: number, to: number) =>
    scores
      .slice(from, to + 1)
      .map((score, offset) => `${xAt(from + offset)},${yAt(score)}`)
      .join(' ')
  const line = toLine(0, historyLastIndex)
  const forecastLine = forecast.length > 0 ? toLine(historyLastIndex, lastIndex) : null
  const rising = scores[historyLastIndex] >= scores[0]
  const xTickIndexes = [
    0,
    ...scores
      .map((_, index) => index)
      .filter(
        (index) =>
          index > 2 &&
          (lastIndex - index) % X_TICK_INTERVAL === 0 &&
          xAt(index) - xAt(0) >= X_TICK_MIN_GAP,
      ),
  ]

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left
    const index = Math.round(((x - PADDING.left) / plotWidth) * lastIndex)
    setActiveIndex(Math.min(lastIndex, Math.max(0, index)))
  }

  const handleKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const step = event.key === 'ArrowLeft' ? -1 : 1
    setActiveIndex((index) => Math.min(lastIndex, Math.max(0, (index ?? historyLastIndex) + step)))
  }

  return (
    <div ref={containerRef} className="relative">
      {width > 0 && (
        <svg
          width={width}
          height={PLOT_HEIGHT + AXIS_HEIGHT}
          role="img"
          aria-label={`최근 ${points.length}일 트렌드 지수${forecast.length > 0 ? `와 ${forecast.length}일 예측` : ''} 그래프. 방향키로 날짜별 값을 볼 수 있습니다.`}
          tabIndex={0}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setActiveIndex(null)}
          onFocus={() => setActiveIndex(historyLastIndex)}
          onBlur={() => setActiveIndex(null)}
          onKeyDown={handleKeyDown}
          className={`block outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${rising ? 'text-green-600' : 'text-red-500'}`}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PADDING.left}
                x2={width - PADDING.right}
                y1={yAt(tick)}
                y2={yAt(tick)}
                className={tick === lower ? 'stroke-zinc-200' : 'stroke-zinc-100'}
              />
              <text
                x={PADDING.left - 8}
                y={yAt(tick)}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-zinc-400 text-[10px] tabular-nums"
              >
                {tick}
              </text>
            </g>
          ))}

          {xTickIndexes.map((index) => (
            <text
              key={index}
              x={xAt(index)}
              y={PLOT_HEIGHT + 16}
              textAnchor={index === 0 ? 'start' : index === lastIndex ? 'end' : 'middle'}
              className="fill-zinc-400 text-[10px] tabular-nums"
            >
              {formatDay(allPoints[index].measuredAt)}
            </text>
          ))}

          {forecastLine && (
            <g>
              <line
                x1={xAt(historyLastIndex)}
                x2={xAt(historyLastIndex)}
                y1={plotTop}
                y2={PLOT_HEIGHT}
                strokeDasharray="3 3"
                className="stroke-zinc-300"
              />
              <text
                x={xAt(historyLastIndex)}
                y={PADDING.top + 4}
                textAnchor="middle"
                className="fill-zinc-400 text-[10px]"
              >
                예측
              </text>
            </g>
          )}

          <polygon
            points={`${xAt(0)},${PLOT_HEIGHT} ${line} ${xAt(historyLastIndex)},${PLOT_HEIGHT}`}
            fill={`url(#${gradientId})`}
          />
          <polyline
            points={line}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {forecastLine && (
            <polyline
              points={forecastLine}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="4 4"
              strokeLinejoin="round"
            />
          )}

          {activeIndex !== null && (
            <line
              x1={xAt(activeIndex)}
              x2={xAt(activeIndex)}
              y1={plotTop}
              y2={PLOT_HEIGHT}
              className="stroke-zinc-300"
            />
          )}
          <circle
            cx={xAt(activeIndex ?? historyLastIndex)}
            cy={yAt(scores[activeIndex ?? historyLastIndex])}
            r="4"
            fill="currentColor"
            stroke="white"
            strokeWidth="2"
          />
        </svg>
      )}

      {activeIndex !== null && (
        <div
          role="status"
          className="pointer-events-none absolute rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-center shadow-md"
          style={{
            left: Math.min(width - 48, Math.max(48, xAt(activeIndex))),
            top: yAt(scores[activeIndex]) - 12,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <p className="text-sm font-bold">{Math.round(scores[activeIndex])}</p>
          <p className="text-[10px] text-zinc-500">
            {formatDay(allPoints[activeIndex].measuredAt)}
            {activeIndex > historyLastIndex && ' · 예측'}
          </p>
        </div>
      )}

      <table className="sr-only">
        <caption>날짜별 트렌드 지수 (100점 환산)</caption>
        <thead>
          <tr>
            <th scope="col">날짜</th>
            <th scope="col">지수</th>
          </tr>
        </thead>
        <tbody>
          {allPoints.map((point, index) => (
            <tr key={point.measuredAt}>
              <td>
                {formatDay(point.measuredAt)}
                {index > historyLastIndex && ' (예측)'}
              </td>
              <td>{Math.round(scores[index])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
