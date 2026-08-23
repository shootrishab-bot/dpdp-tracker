'use client'

import { useStore } from '@/lib/context'
import { CATEGORY_LABELS } from '@/lib/obligations-data'
import { ShieldAlert, ShieldCheck, TrendingDown } from 'lucide-react'
import RiskMatrix from '@/components/RiskMatrix'

// Caps come from the Schedule to the DPDP Act 2023 (see section 33(1)):
// item 1 - s.8(5) security safeguards, ₹250 crore; items 2-3 - s.8(6) breach
// intimation and s.9 children, ₹200 crore; item 4 - s.10 SDF obligations,
// ₹150 crore; item 7 - any other provision, ₹50 crore.
// The 'low' tier is intentionally absent: the only sub-₹50 crore penalty in the
// Schedule is item 5 (₹10,000, s.15 duties of a Data Principal), which is not a
// Data Fiduciary obligation and is not tracked here.
const TIERS = [
  { tier: 'critical', label: 'Critical risk', cap: 'Up to ₹250 crore', accent: 'var(--red)', bg: 'var(--red-bg)', border: 'var(--red-border)', text: 'var(--red-bright)' },
  { tier: 'high', label: 'High risk', cap: 'Up to ₹150 crore', accent: 'var(--amber)', bg: 'var(--amber-bg)', border: 'var(--amber-border)', text: 'var(--amber-bright)' },
  { tier: 'medium', label: 'Medium risk', cap: 'Up to ₹50 crore', accent: 'var(--amber)', bg: 'var(--amber-bg)', border: 'var(--amber-border)', text: 'var(--amber-bright)' },
]

export default function RiskPage() {
  const { relevantObligations, statuses } = useStore()

  const pendingByTier = TIERS.map(t => ({
    ...t,
    obligations: relevantObligations.filter(o => o.penalty_tier === t.tier && (!statuses[o.id] || statuses[o.id] === 'pending')),
  }))

  const mitigated = relevantObligations.filter(o => statuses[o.id] === 'done' || statuses[o.id] === 'not_applicable').length

  return (
    <div className="page">
      <h1 className="page-title">Risk and penalties</h1>
      <p className="page-sub">Outstanding obligations ranked by penalty exposure under the Schedule to the DPDP Act 2023</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Critical gaps</div>
          <div className="stat-value" style={{ color: 'var(--red)' }}>{pendingByTier[0].obligations.length}</div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>up to ₹250 crore</p>
        </div>
        <div className="stat-card">
          <div className="stat-label">High-risk gaps</div>
          <div className="stat-value" style={{ color: 'var(--amber)' }}>{pendingByTier[1].obligations.length}</div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>up to ₹150 crore</p>
        </div>
        <div className="stat-card">
          <div className="stat-label">Mitigated</div>
          <div className="stat-value" style={{ color: 'var(--green)' }}>{mitigated}</div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>of {relevantObligations.length} total</p>
        </div>
      </div>

      {/* Exposure matrix: where the open risk concentrates */}
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>Exposure by category and tier</div>
        <RiskMatrix obligations={relevantObligations} statuses={statuses} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {pendingByTier.map(({ tier, label, cap, accent, bg, border, text, obligations }) => (
          <div key={tier} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {obligations.length === 0
                  ? <ShieldCheck size={15} color="var(--green)" />
                  : <ShieldAlert size={15} color={accent} />
                }
                <span style={{ fontSize: 13, fontWeight: 600, color: text }}>{label}</span>
              </div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{cap}</span>
            </div>

            {obligations.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-surface)', borderRadius: 8, padding: '10px 12px' }}>
                <ShieldCheck size={13} color="var(--green)" />
                <span style={{ fontSize: 13, color: 'var(--green)', fontWeight: 500 }}>All {tier} obligations addressed</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {obligations.map(o => (
                  <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, background: 'var(--bg-surface)', borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 3 }}>{o.title}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{o.section_reference} · {CATEGORY_LABELS[o.category]} · {o.phase === 2 ? 'Phase 2' : o.phase === 3 ? 'Phase 3' : 'Phase 4 (SDF)'}</p>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: text, whiteSpace: 'nowrap' }}>{o.penalty_amount}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 16, marginTop: 16, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <TrendingDown size={13} color="var(--text-muted)" style={{ marginTop: 1, flexShrink: 0 }} />
        <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          Figures are the statutory maxima set out in the Schedule to the DPDP Act 2023, read with section 33. A penalty is imposed only where the Board determines, on conclusion of an inquiry, that the breach is significant, and the amount is fixed having regard to the seven factors in section 33(2).
        </p>
      </div>
    </div>
  )
}
