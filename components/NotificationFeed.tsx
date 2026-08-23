'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Bell, AlertTriangle, Users, Timer, CheckCircle2 } from 'lucide-react'
import { useStore } from '@/lib/context'
import { RULE_COMMENCEMENT, getCountdown } from '@/lib/commencement'

interface Notice {
  id: string
  severity: 'critical' | 'warning' | 'info'
  icon: React.ComponentType<{ size?: number | string; color?: string; style?: React.CSSProperties }>
  title: string
  detail: string
  href: string
}

export default function NotificationFeed() {
  const { relevantObligations, statuses, rights, breaches } = useStore()
  const [open, setOpen] = useState(false)
  // Clock is read into state (not during render) so the notice list stays a
  // pure computation; it re-ticks every minute to keep the 72h clocks honest.
  const [nowMs, setNowMs] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only value; reading it during render would break SSR hydration
    setNowMs(Date.now())
    const t = setInterval(() => setNowMs(Date.now()), 60000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const notices: Notice[] = useMemo(() => {
    const out: Notice[] = []
    if (nowMs === 0) return out

    // Breach 72-hour clocks: preliminary sent, detailed still due
    breaches
      .filter(b => b.status !== 'closed' && !b.date_notified_board_detailed)
      .forEach(b => {
        const awareMs = new Date(b.date_discovered + 'T00:00:00').getTime()
        const hoursLeft = Math.round(72 - (nowMs - awareMs) / 3600000)
        out.push({
          id: `breach-${b.id}`,
          severity: hoursLeft <= 24 ? 'critical' : 'warning',
          icon: AlertTriangle,
          title: hoursLeft > 0 ? `Detailed breach report due in ~${hoursLeft}h` : 'Detailed breach report overdue',
          detail: b.title,
          href: '/breaches',
        })
      })

    // Rights requests aging past a week
    rights
      .filter(r => r.status !== 'closed' && r.status !== 'responded')
      .forEach(r => {
        const days = Math.floor((nowMs - new Date(r.date_received + 'T00:00:00').getTime()) / 86400000)
        if (days >= 7) {
          out.push({
            id: `rights-${r.id}`,
            severity: days >= 30 ? 'critical' : 'warning',
            icon: Users,
            title: `Rights request open ${days} days`,
            detail: `${r.principal_name} · ${r.type}`,
            href: '/rights',
          })
        }
      })

    // Critical obligations not started
    const critPending = relevantObligations.filter(
      o => o.penalty_tier === 'critical' && (!statuses[o.id] || statuses[o.id] === 'pending')
    )
    if (critPending.length > 0) {
      out.push({
        id: 'crit-pending',
        severity: 'critical',
        icon: AlertTriangle,
        title: `${critPending.length} critical obligation${critPending.length > 1 ? 's' : ''} not started`,
        detail: `Up to ${critPending[0].penalty_amount.replace('Up to ', '')} exposure per instance`,
        href: '/obligations?status=pending',
      })
    }

    // Commencement inside 120 days
    const targets = [
      { date: RULE_COMMENCEMENT.oneYear, label: 'Phase 2: Consent Manager registration' },
      { date: RULE_COMMENCEMENT.eighteenMonths, label: 'Phase 3: all substantive obligations' },
    ]
    targets.forEach((t, i) => {
      const c = getCountdown(t.date)
      if (!c.past && c.days <= 120) {
        out.push({
          id: `comm-${i}`,
          severity: c.days <= 30 ? 'warning' : 'info',
          icon: Timer,
          title: `${t.label} in ${c.days} days`,
          detail: t.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
          href: '/commencement',
        })
      }
    })

    const rank = { critical: 0, warning: 1, info: 2 }
    return out.sort((a, b) => rank[a.severity] - rank[b.severity])
  }, [relevantObligations, statuses, rights, breaches, nowMs])

  const sevColor = { critical: 'var(--red-bright)', warning: 'var(--amber-bright)', info: 'var(--teal-bright)' }

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="top-icon-btn"
        aria-label={notices.length > 0 ? `${notices.length} notifications` : 'No notifications'}
        onClick={() => setOpen(o => !o)}
      >
        <Bell size={15} />
        {notices.length > 0 && (
          <span className="tabular" style={{
            position: 'absolute', top: -5, right: -5, minWidth: 16, height: 16,
            borderRadius: 8, background: 'var(--red)', color: '#fff',
            fontSize: 9.5, fontWeight: 700, display: 'flex', alignItems: 'center',
            justifyContent: 'center', padding: '0 4px', border: '1.5px solid var(--bg-base)',
          }}>{notices.length}</span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 350,
          background: 'var(--bg-surface)', border: '1px solid var(--border-bright)',
          borderRadius: 8, boxShadow: '0 12px 32px rgba(0,0,0,0.18)', zIndex: 150, overflow: 'hidden',
        }}>
          <div style={{ padding: '11px 14px', borderBottom: '1px solid var(--border)', fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>
            Needs attention
          </div>
          <div style={{ maxHeight: 360, overflowY: 'auto' }}>
            {notices.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '18px 14px' }}>
                <CheckCircle2 size={15} color="var(--green)" />
                <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Nothing needs attention right now.</span>
              </div>
            ) : (
              notices.map(n => (
                <button
                  key={n.id}
                  onClick={() => { setOpen(false); router.push(n.href) }}
                  style={{
                    display: 'flex', gap: 10, width: '100%', padding: '11px 14px', textAlign: 'left',
                    background: 'none', border: 'none', borderBottom: '1px solid var(--border)',
                    cursor: 'pointer', alignItems: 'flex-start',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <n.icon size={14} color={sevColor[n.severity]} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 1 }}>{n.title}</span>
                    <span style={{ display: 'block', fontSize: 11.5, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.detail}</span>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
