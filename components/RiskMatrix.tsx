'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Obligation, ObligationStatus } from '@/lib/supabase'
import { CATEGORY_LABELS } from '@/lib/obligations-data'

const TIERS = ['critical', 'high', 'medium'] as const
const TIER_LABELS: Record<string, string> = { critical: 'Critical', high: 'High', medium: 'Medium' }

// Category x penalty-tier matrix of OPEN obligations (pending / in progress).
// Sequential single-hue fill: deeper accent = more open items. Counts are
// direct-labeled; zero cells stay surface-colored so the eye lands on exposure.
export default function RiskMatrix({
  obligations, statuses,
}: {
  obligations: Omit<Obligation, 'created_at'>[]
  statuses: Record<string, ObligationStatus>
}) {
  const [hover, setHover] = useState<string | null>(null)
  const [peek, setPeek] = useState<{ key: string; titles: string[] } | null>(null)
  const router = useRouter()

  const { rows, maxCount } = useMemo(() => {
    const open = obligations.filter(o => {
      const s = statuses[o.id]
      return !s || s === 'pending' || s === 'in_progress'
    })
    const cats = Array.from(new Set(obligations.map(o => o.category)))
    const rows = cats.map(cat => {
      const cells = TIERS.map(tier => {
        const openHere = open.filter(o => o.category === cat && o.penalty_tier === tier)
        return {
          tier,
          count: openHere.length,
          titles: openHere.map(o => o.title),
          total: obligations.filter(o => o.category === cat && o.penalty_tier === tier).length,
        }
      })
      return { cat, cells, rowOpen: cells.reduce((a, c) => a + c.count, 0) }
    }).filter(r => r.cells.some(c => c.total > 0))
    const maxCount = Math.max(1, ...rows.flatMap(r => r.cells.map(c => c.count)))
    return { rows, maxCount }
  }, [obligations, statuses])

  // 4-step single-hue scale via opacity over the surface; label flips to white
  // on the deepest step only.
  function cellStyle(count: number) {
    if (count === 0) return { background: 'var(--bg-elevated)', color: 'var(--text-muted)' }
    const t = count / maxCount
    if (t <= 0.34) return { background: 'color-mix(in srgb, var(--teal) 18%, var(--bg-surface))', color: 'var(--text-primary)' }
    if (t <= 0.67) return { background: 'color-mix(in srgb, var(--teal) 45%, var(--bg-surface))', color: 'var(--text-primary)' }
    return { background: 'var(--teal)', color: '#ffffff' }
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'separate', borderSpacing: 2, width: '100%' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0 8px 6px 0' }}>Category</th>
            {TIERS.map(t => (
              <th key={t} style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '0 4px 6px', minWidth: 64 }}>{TIER_LABELS[t]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.cat}>
              <td style={{ fontSize: 12, color: 'var(--text-secondary)', padding: '0 10px 0 0', whiteSpace: 'nowrap' }}>
                {CATEGORY_LABELS[r.cat] ?? r.cat}
              </td>
              {r.cells.map(c => {
                const key = `${r.cat}-${c.tier}`
                const st = cellStyle(c.count)
                const clickable = c.count > 0
                return (
                  <td
                    key={c.tier}
                    onMouseEnter={() => { setHover(key); if (clickable) setPeek({ key, titles: c.titles }) }}
                    onMouseLeave={() => { setHover(null); setPeek(p => (p?.key === key ? null : p)) }}
                    onClick={() => clickable && router.push(`/obligations?focus=${encodeURIComponent(r.cat)}:${c.tier}`)}
                    onKeyDown={e => { if (clickable && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); router.push(`/obligations?focus=${encodeURIComponent(r.cat)}:${c.tier}`) } }}
                    tabIndex={clickable ? 0 : -1}
                    role={clickable ? 'button' : undefined}
                    aria-label={clickable ? `${c.count} open ${c.tier} obligations in ${CATEGORY_LABELS[r.cat] ?? r.cat}. Open them.` : undefined}
                    title={c.total === 0 ? 'No obligations in this cell' : `${c.count} of ${c.total} open`}
                    className="tabular"
                    style={{
                      textAlign: 'center', fontSize: 12, fontWeight: 600,
                      padding: '7px 4px', borderRadius: 5,
                      position: 'relative',
                      cursor: clickable ? 'pointer' : 'default',
                      outline: hover === key ? '2px solid var(--teal)' : 'none',
                      outlineOffset: -1,
                      opacity: c.total === 0 ? 0.35 : 1,
                      ...st,
                    }}
                  >
                    {c.total === 0 ? '·' : c.count}
                    {peek?.key === key && (
                      <span
                        role="tooltip"
                        style={{
                          position: 'absolute', bottom: 'calc(100% + 8px)', left: '50%', transform: 'translateX(-50%)',
                          width: 250, textAlign: 'left', zIndex: 30, pointerEvents: 'none',
                          background: 'var(--bg-surface)', color: 'var(--text-primary)',
                          border: '1px solid var(--border-bright)', borderRadius: 8,
                          boxShadow: 'var(--shadow-pop)', padding: '9px 11px',
                          fontSize: 11.5, fontWeight: 400, lineHeight: 1.5, whiteSpace: 'normal',
                          fontFamily: 'var(--font-sans)',
                        }}
                      >
                        <strong style={{ display: 'block', marginBottom: 4, fontSize: 11 }}>
                          {c.count} open · click to open {c.count > 1 ? 'them' : 'it'}
                        </strong>
                        {c.titles.slice(0, 3).map(t => (
                          <span key={t} style={{ display: 'block', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>• {t}</span>
                        ))}
                        {c.titles.length > 3 && (
                          <span style={{ display: 'block', color: 'var(--text-muted)', marginTop: 2 }}>+{c.titles.length - 3} more</span>
                        )}
                      </span>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 8 }}>
        Open obligations (not started or in progress) by category and penalty tier. Deeper fill = more open items. Click any cell to jump to those obligations.
      </p>
    </div>
  )
}
