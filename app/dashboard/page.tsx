'use client'

import { useStore } from '@/lib/context'
import { CATEGORY_LABELS } from '@/lib/obligations-data'
import {
  AlertTriangle, CheckCircle2, Clock, TrendingUp, ArrowRight, Shield,
  AlertCircle, Timer, Layers, CircleDot, Users, ShieldAlert, CalendarClock,
} from 'lucide-react'
import { RULE_COMMENCEMENT, getCountdown } from '@/lib/commencement'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import ScoreTrend from '@/components/ScoreTrend'

function useNow() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(t)
  }, [])
  return now
}

// 270deg gauge arc (gap at the bottom). Fill length is proportional to the actual score,
// so a low score reads as mostly-empty track, not a misleadingly full glowing ring.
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

const SCORE_GAUGE_START = 150
const SCORE_GAUGE_END = 390

function ScoreRing({ score, arcColor, textColor }: { score: number; arcColor: string; textColor: string }) {
  const size = 196
  const cx = size / 2, cy = size / 2, r = 84
  const stroke = 12
  const pct = Math.max(0, Math.min(100, score)) / 100
  const fillEnd = SCORE_GAUGE_START + (SCORE_GAUGE_END - SCORE_GAUGE_START) * pct
  const startPt = polar(cx, cy, r, SCORE_GAUGE_START)
  const endPt = polar(cx, cy, r, SCORE_GAUGE_END)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size}>
          <circle cx={cx} cy={cy} r={r - stroke / 2 - 9} fill="var(--bg-elevated)" />
          <path d={arcPath(cx, cy, r, SCORE_GAUGE_START, SCORE_GAUGE_END)} fill="none" stroke="var(--border-bright)" strokeWidth={stroke} strokeLinecap="round" />
          {pct > 0.015 && (
            <path
              d={arcPath(cx, cy, r, SCORE_GAUGE_START, fillEnd)} fill="none" stroke={arcColor} strokeWidth={stroke} strokeLinecap="round"
            />
          )}
          <text x={startPt.x} y={startPt.y + 17} textAnchor="middle" fontSize="9.5" fill="var(--text-muted)">0</text>
          <text x={endPt.x} y={endPt.y + 17} textAnchor="middle" fontSize="9.5" fill="var(--text-muted)">100</text>
        </svg>
        {/* Only the number sits inside the dial. The label lives below the ring:
            "COMPLIANCE SCORE" set in caps is far wider than the inner disc. */}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="tabular" style={{ fontSize: 46, fontWeight: 800, color: textColor, lineHeight: 1, letterSpacing: '-0.03em' }}>{score}%</span>
        </div>
      </div>
      <span style={{
        fontSize: 13, fontWeight: 800, color: 'var(--text-primary)',
        textTransform: 'uppercase', letterSpacing: '0.08em',
      }}>Compliance score</span>
    </div>
  )
}

export default function Dashboard() {
  const { complianceStats, score, scoreHistory, statuses, isSdf, orgName, relevantObligations, rights, breaches } = useStore()
  useNow()

  const criticalPending = relevantObligations.filter(
    o => o.penalty_tier === 'critical' && (!statuses[o.id] || statuses[o.id] === 'pending')
  )
  const openRights = rights.filter(r => r.status !== 'closed' && r.status !== 'responded')
  const openBreaches = breaches.filter(b => b.status !== 'closed')

  const byCategory = Object.entries(
    relevantObligations.reduce<Record<string, { total: number; done: number }>>((acc, o) => {
      if (!acc[o.category]) acc[o.category] = { total: 0, done: 0 }
      acc[o.category].total++
      if (statuses[o.id] === 'done' || statuses[o.id] === 'not_applicable') acc[o.category].done++
      return acc
    }, {})
  )

  const scoreArc = score >= 80 ? 'var(--teal)' : score >= 50 ? 'var(--amber)' : 'var(--red)'
  const scoreColor = score >= 80 ? 'var(--teal-bright)' : score >= 50 ? 'var(--amber-bright)' : 'var(--red-bright)'
  const scoreTier = score >= 80 ? { label: 'On track', bg: 'var(--teal-bg)', border: 'var(--teal-border)', glow: 'rgba(52,211,153,0.20)' }
    : score >= 50 ? { label: 'Needs attention', bg: 'var(--amber-bg)', border: 'var(--amber-border)', glow: 'rgba(251,191,36,0.18)' }
    : { label: 'Critical', bg: 'var(--red-bg)', border: 'var(--red-border)', glow: 'rgba(248,113,113,0.18)' }

  const phases = [
    { phase: 2, label: 'Consent Manager', color: 'var(--amber)', bright: 'var(--amber-bright)', bg: 'var(--amber-bg)', border: 'var(--amber-border)', date: RULE_COMMENCEMENT.oneYear },
    { phase: 3, label: 'All obligations', color: 'var(--blue)', bright: 'var(--blue-bright)', bg: 'var(--blue-bg)', border: 'var(--blue-border)', date: RULE_COMMENCEMENT.eighteenMonths },
  ].map(p => {
    const obs = relevantObligations.filter(o => o.phase === p.phase)
    const done = obs.filter(o => statuses[o.id] === 'done' || statuses[o.id] === 'not_applicable').length
    const pct = obs.length ? Math.round((done / obs.length) * 100) : 0
    return { ...p, done, total: obs.length, pct }
  })

  const nextTarget = [RULE_COMMENCEMENT.oneYear, RULE_COMMENCEMENT.eighteenMonths].find(d => d > new Date())
  const nextCountdown = nextTarget ? getCountdown(nextTarget) : null

  return (
    <div style={{ padding: 'clamp(16px, 3vw, 32px)', maxWidth: 1440, margin: '0 auto' }}>
      <div style={{ marginBottom: 22, display: 'flex', alignItems: 'center', gap: 10 }}>
        <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>{orgName}</h1>
        {isSdf && <span className="badge badge-purple">SDF</span>}
        {(orgName === 'Your Organisation' || orgName === 'My Organisation') && (
          <Link href="/settings" style={{ fontSize: 11, color: 'var(--teal-bright)', textDecoration: 'none' }}>Set firm name →</Link>
        )}
      </div>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: -14, marginBottom: 22 }}>DPDP Act 2023 &amp; Rules 2025 - compliance overview</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: 20, alignItems: 'start' }} className="dashboard-grid">
        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Hero: score (standalone, prominent) + critical / next deadline */}
          <div className="hero-grid" style={{ display: 'grid', gap: 16 }}>
            <div className="card" style={{
              padding: '26px 22px', display: 'flex', flexDirection: 'column', alignItems: 'center',
              position: 'relative', overflow: 'hidden',
            }}>
              <ScoreRing score={score} arcColor={scoreArc} textColor={scoreColor} />
              <span className="badge" style={{ background: scoreTier.bg, color: scoreColor, borderColor: scoreTier.border, marginTop: 12, position: 'relative' }}>
                {scoreTier.label}
              </span>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10, textAlign: 'center', position: 'relative' }}>
                {complianceStats.done + complianceStats.not_applicable} of {complianceStats.total} obligations complete
              </p>
            </div>

            <div className="card" style={{ padding: 24, minWidth: 0, display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'flex-start' }}>
              <div style={{ flex: 1, minWidth: 240 }}>
                {criticalPending.length > 0 ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <AlertTriangle size={14} color="var(--red-bright)" />
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                        {criticalPending.length} critical obligation{criticalPending.length > 1 ? 's' : ''} not yet started
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {criticalPending.slice(0, 3).map(o => (
                        <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                          <div style={{ minWidth: 0 }}>
                            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.title}</p>
                            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{o.section_reference}</p>
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--red-bright)', whiteSpace: 'nowrap' }}>{o.penalty_amount}</span>
                        </div>
                      ))}
                    </div>
                    <Link href="/obligations" style={{ fontSize: 12, color: 'var(--teal-bright)', textDecoration: 'none', marginTop: 14, display: 'inline-block' }}>
                      View all {criticalPending.length} critical obligations →
                    </Link>
                  </>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle2 size={14} color="var(--teal-bright)" />
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>No critical obligations outstanding</span>
                  </div>
                )}
              </div>

              {nextTarget && nextCountdown && (
                <div style={{ flexShrink: 0, minWidth: 180, borderLeft: '1px solid var(--border)', paddingLeft: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <CalendarClock size={12} color="var(--text-muted)" />
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Next deadline</span>
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>Rule 4</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>Consent Manager registration</p>
                  <div className="tabular" style={{ fontSize: 20, fontWeight: 700, color: 'var(--amber-bright)' }}>
                    {nextCountdown.days}d {nextCountdown.hours}h
                  </div>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                    {nextTarget.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Score trend */}
          <div className="card" style={{ padding: '18px 22px' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Compliance score, last 90 days</div>
            <ScoreTrend history={scoreHistory} />
          </div>

          {/* Compact stat row */}
          <div className="card" style={{ padding: '18px 22px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 18 }}>
            {[
              { icon: CheckCircle2, value: complianceStats.done, label: 'Completed', color: 'var(--teal-bright)', bg: 'var(--teal-bg)', border: 'var(--teal-border)' },
              { icon: Clock, value: complianceStats.in_progress, label: 'In progress', color: 'var(--blue-bright)', bg: 'var(--blue-bg)', border: 'var(--blue-border)' },
              { icon: CircleDot, value: complianceStats.pending, label: 'Not started', color: 'var(--text-muted)', bg: 'var(--bg-elevated)', border: 'var(--border)' },
              { icon: Layers, value: complianceStats.total, label: 'Total obligations', color: 'var(--text-primary)', bg: 'var(--bg-elevated)', border: 'var(--border)' },
            ].map(({ icon: Icon, value, label, color, bg, border }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="icon-tile" style={{ background: bg, border: `1px solid ${border}` }}>
                  <Icon size={16} color={color} />
                </div>
                <div>
                  <div className="tabular" style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Category + Phase progress */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }} className="grid-collapse-1">
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <TrendingUp size={13} color="var(--amber-bright)" />
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Compliance by category</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                {byCategory.map(([cat, { total, done }]) => {
                  const pct = Math.round((done / total) * 100)
                  return (
                    <div key={cat}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{CATEGORY_LABELS[cat] ?? cat}</span>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{done}/{total}</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${pct}%`, background: pct === 100 ? 'var(--teal)' : pct > 0 ? 'var(--amber)' : 'var(--border)' }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="card" style={{ padding: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 14 }}>Phase progress</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--teal-bg)', border: '1px solid var(--teal-border)', borderRadius: 12, padding: '10px 12px' }}>
                  <div className="icon-tile" style={{ width: 30, height: 30, background: 'var(--bg-surface)' }}>
                    <CheckCircle2 size={14} color="var(--teal-bright)" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--teal-bright)' }}>Phase 1</p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Board constitution</p>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--teal-bright)', whiteSpace: 'nowrap' }}>In force</span>
                </div>
                {phases.map(p => (
                  <div key={p.phase} style={{ display: 'flex', alignItems: 'center', gap: 12, background: p.bg, border: `1px solid ${p.border}`, borderRadius: 12, padding: '10px 12px' }}>
                    <div className="icon-tile" style={{ width: 30, height: 30, background: 'var(--bg-surface)' }}>
                      <span className="tabular" style={{ fontSize: 10, fontWeight: 700, color: p.bright }}>{p.pct}%</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 12, fontWeight: 600, color: p.bright }}>Phase {p.phase}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.label}</p>
                    </div>
                    <span className="tabular" style={{ fontSize: 11, fontWeight: 600, color: p.bright, whiteSpace: 'nowrap' }}>
                      {getCountdown(p.date).days}d
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 14 }}>Operational overview</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0' }}>
                <div className="icon-tile" style={{ background: 'var(--teal-bg)', border: '1px solid var(--teal-border)' }}>
                  <Timer size={15} color="var(--teal-bright)" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Next commencement</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Rule 4 · 13 Nov 2026</p>
                </div>
                {nextCountdown && <span className="tabular" style={{ fontSize: 11, color: 'var(--amber-bright)', fontWeight: 600 }}>{nextCountdown.days}d</span>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0' }}>
                <div className="icon-tile" style={{ background: 'var(--teal-bg)', border: '1px solid var(--teal-border)' }}>
                  <Users size={15} color="var(--teal-bright)" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Rights requests</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{openRights.length === 0 ? 'No open requests' : `${openRights.length} open`}</p>
                </div>
                <Link href="/rights" style={{ fontSize: 11, color: 'var(--teal-bright)', textDecoration: 'none' }}>All →</Link>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0' }}>
                <div className="icon-tile" style={{ background: 'var(--teal-bg)', border: '1px solid var(--teal-border)' }}>
                  <ShieldAlert size={15} color="var(--teal-bright)" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Active breaches</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{openBreaches.length === 0 ? 'No active breaches' : `${openBreaches.length} active`}</p>
                </div>
                <Link href="/breaches" style={{ fontSize: 11, color: 'var(--teal-bright)', textDecoration: 'none' }}>All →</Link>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>Quick actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {[
                { href: '/obligations', label: 'Update obligation status', icon: CheckCircle2 },
                { href: '/rights', label: 'Log a rights request', icon: Clock },
                { href: '/sdf', label: 'Run SDF assessment', icon: Shield },
                { href: '/audit', label: 'Export compliance report', icon: AlertCircle },
              ].map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '9px 8px',
                  borderRadius: 10, textDecoration: 'none', transition: 'background 0.15s',
                }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <Icon size={13} color="var(--amber-bright)" />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
                  <ArrowRight size={11} color="var(--text-muted)" style={{ marginLeft: 'auto' }} />
                </Link>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 12 }}>At a glance</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                ['Act', 'DPDP Act 2023'],
                ['Rules', 'DPDP Rules 2025'],
                ['Applicable since', '11 August 2023'],
                ['All substantive obligations', RULE_COMMENCEMENT.eighteenMonths.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{k}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500, textAlign: 'right' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
