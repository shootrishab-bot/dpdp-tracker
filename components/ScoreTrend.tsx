'use client'

import { useMemo, useRef, useState } from 'react'
import type { ScorePoint } from '@/lib/score-history'

// Single-series compliance-score trend. One line (the accent), area fill,
// recessive grid, crosshair + tooltip on hover. No legend: the title names it.
export default function ScoreTrend({ history }: { history: ScorePoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const W = 560, H = 150
  const PAD_L = 30, PAD_R = 10, PAD_T = 10, PAD_B = 22

  const pts = history
  const { path, area, coords } = useMemo(() => {
    if (pts.length < 2) return { path: '', area: '', coords: [] as { x: number; y: number }[] }
    const innerW = W - PAD_L - PAD_R
    const innerH = H - PAD_T - PAD_B
    const xs = (i: number) => PAD_L + (i / (pts.length - 1)) * innerW
    const ys = (v: number) => PAD_T + (1 - v / 100) * innerH
    const coords = pts.map((p, i) => ({ x: xs(i), y: ys(p.score) }))
    const path = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
    const area = `${path} L ${coords[coords.length - 1].x.toFixed(1)} ${H - PAD_B} L ${coords[0].x.toFixed(1)} ${H - PAD_B} Z`
    return { path, area, coords }
  }, [pts])

  if (pts.length < 2) {
    return (
      <p style={{ fontSize: 12, color: 'var(--text-muted)', padding: '18px 0' }}>
        The trend appears after the tracker has more than one day of history.
      </p>
    )
  }

  function handleMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = ((e.clientX - rect.left) / rect.width) * W
    const innerW = W - PAD_L - PAD_R
    const idx = Math.round(((x - PAD_L) / innerW) * (pts.length - 1))
    setHoverIdx(Math.max(0, Math.min(pts.length - 1, idx)))
  }

  const hover = hoverIdx !== null ? { pt: pts[hoverIdx], c: coords[hoverIdx] } : null
  const first = pts[0], last = pts[pts.length - 1]
  const delta = last.score - first.score
  // A point is recorded only on days the tracker is actually opened, so the
  // number of points is not the number of days elapsed. Report the real span,
  // and say how many readings it rests on when the sampling is sparse.
  const spanDays = Math.max(
    1,
    Math.round((new Date(last.date + 'T00:00:00').getTime() - new Date(first.date + 'T00:00:00').getTime()) / 86400000)
  )
  const sparse = pts.length < spanDays

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 6 }}>
        <span className="tabular" style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>{last.score}%</span>
        <span className="tabular" style={{ fontSize: 12, fontWeight: 600, color: delta >= 0 ? 'var(--green)' : 'var(--red-bright)' }}>
          {delta >= 0 ? '+' : ''}{delta} pts over {spanDays} day{spanDays === 1 ? '' : 's'}
        </span>
        {sparse && (
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {pts.length} readings
          </span>
        )}
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: 'auto', display: 'block', cursor: 'crosshair' }}
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIdx(null)}
        role="img"
        aria-label={`Compliance score trend: ${first.score} percent ${spanDays} days ago to ${last.score} percent today, from ${pts.length} readings`}
      >
        {/* Recessive grid: quartile lines only */}
        {[25, 50, 75].map(v => {
          const y = PAD_T + (1 - v / 100) * (H - PAD_T - PAD_B)
          return (
            <g key={v}>
              <line x1={PAD_L} x2={W - PAD_R} y1={y} y2={y} stroke="var(--border)" strokeWidth="1" />
              <text x={PAD_L - 6} y={y + 3} textAnchor="end" fontSize="9" fill="var(--text-muted)">{v}</text>
            </g>
          )
        })}
        <line x1={PAD_L} x2={W - PAD_R} y1={H - PAD_B} y2={H - PAD_B} stroke="var(--border-bright)" strokeWidth="1" />

        <path d={area} fill="var(--teal)" opacity="0.10" />
        <path d={path} fill="none" stroke="var(--teal)" strokeWidth="2" strokeLinejoin="round" />

        {/* Emphasised endpoint */}
        <circle cx={coords[coords.length - 1].x} cy={coords[coords.length - 1].y} r="3.5" fill="var(--teal)" stroke="var(--bg-surface)" strokeWidth="2" />

        {/* Crosshair + tooltip */}
        {hover && (
          <g>
            <line x1={hover.c.x} x2={hover.c.x} y1={PAD_T} y2={H - PAD_B} stroke="var(--border-bright)" strokeWidth="1" />
            <circle cx={hover.c.x} cy={hover.c.y} r="4" fill="var(--teal)" stroke="var(--bg-surface)" strokeWidth="2" />
            <g transform={`translate(${Math.min(Math.max(hover.c.x - 44, PAD_L), W - PAD_R - 92)}, ${PAD_T})`}>
              <rect width="92" height="30" rx="4" fill="var(--bg-surface)" stroke="var(--border-bright)" />
              <text x="46" y="13" textAnchor="middle" fontSize="9" fill="var(--text-muted)">
                {new Date(hover.pt.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </text>
              <text x="46" y="25" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">{hover.pt.score}%</text>
            </g>
          </g>
        )}

        {/* X labels: first and last date */}
        <text x={PAD_L} y={H - 7} fontSize="9" fill="var(--text-muted)">
          {new Date(first.date + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </text>
        <text x={W - PAD_R} y={H - 7} textAnchor="end" fontSize="9" fill="var(--text-muted)">Today</text>
      </svg>
    </div>
  )
}
