'use client'

import { useStore } from '@/lib/context'
import { RULE_COMMENCEMENT, getCountdown, LAST_VERIFIED } from '@/lib/commencement'
import { ChevronRight, Shield, Layers } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

const PHASE_INFO = [
  {
    phase: 1,
    label: 'Board constitution',
    rule: 'Act ss. 1(2), 2, 18-26, 35, 38-43, 44(1) & (3) · Rules 1, 2, 17-21',
    body: 'Definitions, Board establishment and appointment procedures, meetings procedure. No substantive Data Fiduciary obligations apply yet.',
    date: RULE_COMMENCEMENT.immediate,
    accent: 'var(--teal)', bright: 'var(--teal-bright)', bg: 'var(--teal-bg)', border: 'var(--teal-border)',
    priority: null as string | null,
  },
  {
    phase: 2,
    label: 'Consent Manager Registration',
    rule: 'Act ss. 6(9), 27(1)(d) · Rule 4 · First Schedule',
    body: 'Registration conditions and ongoing obligations for Consent Managers. Minimum net worth ₹2 crore, Board registration, interoperability certification, ongoing reporting obligations.',
    date: RULE_COMMENCEMENT.oneYear,
    accent: 'var(--amber)', bright: 'var(--amber-bright)', bg: 'var(--amber-bg)', border: 'var(--amber-border)',
    priority: 'Medium priority',
  },
  {
    phase: 3,
    label: 'All Substantive Obligations',
    rule: 'Act ss. 3-17, 27-34, 36, 37, 44(2) · Rules 3, 5-16, 22-23',
    body: 'Notice, consent, legitimate uses, security safeguards, breach notification, children\'s data verification, Data Principal rights, cross-border transfer, SDF obligations, exemptions.',
    date: RULE_COMMENCEMENT.eighteenMonths,
    accent: 'var(--blue)', bright: 'var(--blue-bright)', bg: 'var(--blue-bg)', border: 'var(--blue-border)',
    priority: 'High priority',
  },
  {
    phase: 4,
    label: 'SDF-Specific Obligations',
    rule: 'Act s. 10(2) · Rule 13',
    body: `Applies only after the Central Government issues a gazette notification designating the organisation as a Significant Data Fiduciary. No SDF designations had been issued as at ${LAST_VERIFIED}.`,
    date: null,
    accent: 'var(--purple)', bright: 'var(--purple-bright)', bg: 'var(--purple-bg)', border: 'var(--purple-border)',
    priority: 'Conditional',
  },
]

// 270deg gauge arc (gap at the bottom), matching the dashboard's score ring shape.
function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}
function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const start = polar(cx, cy, r, startDeg)
  const end = polar(cx, cy, r, endDeg)
  const largeArc = endDeg - startDeg <= 180 ? 0 : 1
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`
}

const GAUGE_START = 135
const GAUGE_END = 405

function DeadlineRing({ pct, color }: { pct: number; color: string }) {
  const cx = 56, cy = 56, r = 46
  const clamped = Math.min(1, Math.max(0, pct))
  const fillEnd = GAUGE_START + (GAUGE_END - GAUGE_START) * clamped
  return (
    <svg width="112" height="112">
      <path d={arcPath(cx, cy, r, GAUGE_START, GAUGE_END)} fill="none" stroke="var(--border)" strokeWidth="8" strokeLinecap="round" />
      {clamped > 0.01 && (
        <path
          d={arcPath(cx, cy, r, GAUGE_START, fillEnd)} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
        />
      )}
    </svg>
  )
}

export default function TimelinePage() {
  const { statuses, relevantObligations } = useStore()
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only value; reading it during render would break SSR hydration
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const upcoming = PHASE_INFO.find(p => p.date && p.date > (now ?? new Date()))
  const nextCountdown = upcoming?.date ? getCountdown(upcoming.date) : null
  // Elapsed fraction since the previous milestone, for the ring fill
  const prevIdx = upcoming ? PHASE_INFO.indexOf(upcoming) - 1 : -1
  const prevDate = prevIdx >= 0 ? PHASE_INFO[prevIdx].date : RULE_COMMENCEMENT.immediate
  const ringPct = upcoming?.date && now && prevDate
    ? 1 - (upcoming.date.getTime() - now.getTime()) / (upcoming.date.getTime() - prevDate.getTime())
    : 0

  return (
    <div className="page" style={{ maxWidth: 900 }}>
      <h1 className="page-title">Timeline</h1>
      <p className="page-sub">Statutory deadlines and key compliance milestones</p>

      {upcoming && upcoming.date && (
        <div className="card" style={{ padding: 24, marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center' }}>
          <div style={{ position: 'relative', width: 112, height: 112, flexShrink: 0 }}>
            <DeadlineRing pct={ringPct} color={upcoming.accent} />
            {nextCountdown && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span className="tabular" style={{ fontSize: 26, fontWeight: 700, color: upcoming.bright, lineHeight: 1 }}>{nextCountdown.days}</span>
                <span style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 3 }}>days left</span>
              </div>
            )}
          </div>

          <div style={{ flex: 1, minWidth: 220 }}>
            <span style={{ fontSize: 10, fontWeight: 700, color: upcoming.bright, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Next deadline</span>
            <h2 style={{ fontSize: 19, fontWeight: 700, color: 'var(--text-primary)', margin: '4px 0 2px' }}>{upcoming.label}</h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>Phase {upcoming.phase} · {upcoming.rule}</p>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: 480 }}>{upcoming.body}</p>
          </div>

          <div style={{ flexShrink: 0, textAlign: 'right' }}>
            {upcoming.priority && (
              <span className="badge" style={{ background: upcoming.bg, color: upcoming.bright, borderColor: upcoming.border, marginBottom: 8, display: 'inline-block' }}>
                {upcoming.priority}
              </span>
            )}
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8 }}>
              {upcoming.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <Link href="/obligations" style={{ fontSize: 12, color: upcoming.bright, textDecoration: 'none', marginTop: 6, display: 'inline-block' }}>
              View obligations →
            </Link>
          </div>
        </div>
      )}

      {/* Vertical milestone timeline */}
      <div style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', left: 15, top: 8, bottom: 8, width: 1, background: 'var(--border)' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {PHASE_INFO.map(p => {
            const phaseObs = relevantObligations.filter(o => o.phase === p.phase)
            const done = phaseObs.filter(o => statuses[o.id] === 'done' || statuses[o.id] === 'not_applicable').length
            const inForce = p.date ? p.date <= (now ?? new Date(0)) : false

            return (
              <div key={p.phase} style={{ position: 'relative', paddingLeft: 44 }}>
                <div style={{
                  position: 'absolute', left: 8, top: 18, width: 14, height: 14,
                  borderRadius: '50%', background: inForce ? p.accent : 'var(--bg-elevated)',
                  border: `2px solid ${inForce ? p.accent : 'var(--border-bright)'}`,
                  boxShadow: inForce ? `0 0 0 3px ${p.bg}` : 'none',
                }} />
                <div className="card" style={{ padding: '16px 18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 10, fontWeight: 700, color: p.bright, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Phase {p.phase}</span>
                        {inForce ? (
                          <span className="badge" style={{ background: 'var(--teal-bg)', color: 'var(--teal-bright)', borderColor: 'var(--teal-border)' }}>In force</span>
                        ) : p.priority ? (
                          <span className="badge" style={{ background: p.bg, color: p.bright, borderColor: p.border }}>{p.priority}</span>
                        ) : null}
                      </div>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 3 }}>{p.label}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.rule}</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      {p.date ? (
                        <>
                          <div className="tabular" style={{ fontSize: 13, fontWeight: 600, color: inForce ? 'var(--teal-bright)' : p.bright }}>
                            {p.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                          {!inForce && (
                            <div className="tabular" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                              {getCountdown(p.date).days}d remaining
                            </div>
                          )}
                        </>
                      ) : (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Gazette TBC</div>
                      )}
                    </div>
                  </div>

                  {phaseObs.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                      <Layers size={12} color="var(--text-muted)" />
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{done}/{phaseObs.length} obligations complete</span>
                      <div className="progress-bar" style={{ flex: 1, maxWidth: 160 }}>
                        <div className="progress-fill" style={{ width: `${phaseObs.length ? Math.round((done / phaseObs.length) * 100) : 0}%`, background: p.accent }} />
                      </div>
                      <Link href="/obligations" style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
                        <ChevronRight size={14} />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="card" style={{ padding: 16, marginTop: 16, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <Shield size={13} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 1 }} />
        <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.7 }}>
          All dates are derived from Gazette notifications G.S.R. 843(E) and G.S.R. 846(E), both dated 13 November 2025. See the <Link href="/commencement" style={{ color: 'var(--text-secondary)' }}>Commencement</Link> page for live countdowns.
        </p>
      </div>
    </div>
  )
}
