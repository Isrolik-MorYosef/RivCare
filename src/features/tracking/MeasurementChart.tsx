import { useEffect, useRef, useState } from 'react'
import { formatDayMonth, formatNumericDay } from '../../domain/dates'
import type { MeasurementSeries } from '../../domain/types'

const HEIGHT = 200
const PAD = { top: 12, bottom: 28, axis: 44, end: 12 }

/** Single-series line. Time runs right to left, like every other timeline in the app. */
export function MeasurementChart({ series }: { series: MeasurementSeries }) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const { points, digits, unit, name } = series
  const values = points.map((p) => p.value)
  const low = Math.floor(Math.min(...values) * 2 - 0.5) / 2
  const high = Math.ceil(Math.max(...values) * 2 + 0.5) / 2
  const right = width - PAD.axis
  const x = (i: number) => right - 8 - (i / Math.max(1, points.length - 1)) * (right - PAD.end - 8)
  const y = (v: number) => PAD.top + ((high - v) / (high - low)) * (HEIGHT - PAD.top - PAD.bottom)
  const step = 0.5 * Math.ceil((high - low) / 0.5 / 4)
  const grid = Array.from({ length: Math.floor((high - low) / step) + 1 }, (_, i) => low + i * step)
  const labelEvery = Math.ceil(points.length / Math.max(2, Math.floor(width / 90)))

  const onMove = (e: React.PointerEvent) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left
    const nearest = points.reduce((best, _, i) => (Math.abs(x(i) - px) < Math.abs(x(best) - px) ? i : best), 0)
    setActive(nearest)
  }
  const shown = active === null ? null : points[active]

  return (
    <div ref={ref} dir="ltr" className="relative">
      {width > 0 && (
        <svg
          width={width} height={HEIGHT} aria-hidden className="block touch-pan-y"
          onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setActive(null)}
        >
          {grid.map((v) => (
            <g key={v}>
              <line x1={PAD.end} x2={right} y1={y(v)} y2={y(v)} className="stroke-line" />
              <text x={width} y={y(v) + 4} textAnchor="end" className="fill-ink-muted text-caption">{v.toFixed(1)}</text>
            </g>
          ))}
          {points.map((p, i) => i % labelEvery === 0 && (
            <text key={p.date} x={x(i)} y={HEIGHT - 6} textAnchor="middle" className="fill-ink-muted text-caption">{formatNumericDay(p.date)}</text>
          ))}
          {active !== null && <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={HEIGHT - PAD.bottom} className="stroke-line-strong" />}
          <polyline
            points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')}
            fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="stroke-brand"
          />
          <circle cx={x(active ?? points.length - 1)} cy={y(points[active ?? points.length - 1].value)} r="5" strokeWidth="2" className="fill-brand stroke-surface" />
        </svg>
      )}
      {shown && active !== null && (
        <div
          dir="rtl" className="pointer-events-none absolute top-0 rounded-control bg-ink px-3 py-1.5 text-caption whitespace-nowrap text-white"
          style={{ left: x(active), transform: `translateX(${x(active) > width / 2 ? 'calc(-100% - 10px)' : '10px'})` }}
        >
          {formatDayMonth(shown.date)}: <bdi className="font-semibold">{shown.value.toFixed(digits)} {unit}</bdi>
        </div>
      )}
      <table dir="rtl" className="sr-only">
        <caption>{name}</caption>
        <tbody>{points.map((p) => <tr key={p.date}><th scope="row">{formatDayMonth(p.date)}</th><td>{p.value.toFixed(digits)} {unit}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
