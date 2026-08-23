'use client'

import { useState, useEffect, useRef, useMemo, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useStore } from '@/lib/context'
import { CATEGORY_LABELS } from '@/lib/obligations-data'
import { STATUS_LABELS } from '@/lib/activity'
import type { ObligationStatus } from '@/lib/supabase'
import { ChevronDown, ChevronUp, Search, ArrowUpDown, ArrowUp, ArrowDown, History, Target, X } from 'lucide-react'

const STATUS_BADGE: Record<string, string> = {
  pending: 'badge-na', in_progress: 'badge-in-progress', done: 'badge-done', not_applicable: 'badge-na',
}
const PENALTY_BADGE: Record<string, string> = {
  critical: 'badge-critical', high: 'badge-high', medium: 'badge-medium', low: 'badge-green',
}
const TIER_RANK: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 }
const STATUS_RANK: Record<string, number> = { pending: 0, in_progress: 1, done: 2, not_applicable: 3 }

type SortKey = 'title' | 'category' | 'tier' | 'phase' | 'status'
type SortDir = 'asc' | 'desc'

function relTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(ms / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function ObligationsInner() {
  const { relevantObligations, statuses, notes, assignees, activity, setStatus, setNote, setAssignee } = useStore()
  const [expanded, setExpanded] = useState<string | null>(null)
  const searchParams = useSearchParams()
  const highlightId = searchParams.get('highlight')
  const focusCell = searchParams.get('focus') // "category:tier" from the risk matrix
  const highlightRef = useRef<HTMLTableRowElement | null>(null)
  const [flashIds, setFlashIds] = useState<Set<string>>(new Set())

  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPhase, setFilterPhase] = useState('all')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterPenalty, setFilterPenalty] = useState('all')
  const [search, setSearch] = useState(searchParams.get('q') ?? '')
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [checked, setChecked] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (highlightId) {
      setExpanded(highlightId)
      const t = setTimeout(() => {
        highlightRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 150)
      return () => clearTimeout(t)
    }
  }, [highlightId])

  // Arriving from the risk matrix: flash every open obligation in that cell,
  // scroll the first into view, then let the flash fade.
  useEffect(() => {
    if (!focusCell) return
    const [cat, tier] = focusCell.split(':')
    const ids = relevantObligations
      .filter(o => o.category === cat && o.penalty_tier === tier)
      .filter(o => { const st = statuses[o.id]; return !st || st === 'pending' || st === 'in_progress' })
      .map(o => o.id)
    if (ids.length === 0) return
    setFlashIds(new Set(ids))
    const scrollT = setTimeout(() => {
      document.querySelector(`[data-ob="${ids[0]}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 150)
    const fadeT = setTimeout(() => setFlashIds(new Set()), 3200)
    return () => { clearTimeout(scrollT); clearTimeout(fadeT) }
  }, [focusCell, relevantObligations, statuses])

  const categories = Array.from(new Set(relevantObligations.map(o => o.category)))
  const focusLabel = focusCell
    ? `${focusCell.split(':')[1]}-tier ${(CATEGORY_LABELS[focusCell.split(':')[0]] ?? focusCell.split(':')[0]).toLowerCase()}`
    : ''

  const filtered = useMemo(() => {
    const list = relevantObligations.filter(o => {
      if (filterStatus !== 'all' && (statuses[o.id] ?? 'pending') !== filterStatus) return false
      if (filterPhase !== 'all' && String(o.phase) !== filterPhase) return false
      if (filterCategory !== 'all' && o.category !== filterCategory) return false
      if (filterPenalty !== 'all' && o.penalty_tier !== filterPenalty) return false
      if (search) {
        const q = search.toLowerCase()
        if (!o.title.toLowerCase().includes(q) && !o.description.toLowerCase().includes(q) && !o.section_reference.toLowerCase().includes(q)) return false
      }
      return true
    })
    if (!sortKey) return list
    const dir = sortDir === 'asc' ? 1 : -1
    return [...list].sort((a, b) => {
      switch (sortKey) {
        case 'title': return dir * a.title.localeCompare(b.title)
        case 'category': return dir * (CATEGORY_LABELS[a.category] ?? '').localeCompare(CATEGORY_LABELS[b.category] ?? '')
        case 'tier': return dir * (TIER_RANK[a.penalty_tier] - TIER_RANK[b.penalty_tier])
        case 'phase': return dir * (a.phase - b.phase)
        case 'status': return dir * (STATUS_RANK[statuses[a.id] ?? 'pending'] - STATUS_RANK[statuses[b.id] ?? 'pending'])
      }
    })
  }, [relevantObligations, statuses, filterStatus, filterPhase, filterCategory, filterPenalty, search, sortKey, sortDir])

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      if (sortDir === 'asc') setSortDir('desc')
      else { setSortKey(null); setSortDir('asc') }
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const allVisibleChecked = filtered.length > 0 && filtered.every(o => checked.has(o.id))

  function toggleAll() {
    setChecked(allVisibleChecked ? new Set() : new Set(filtered.map(o => o.id)))
  }

  function toggleOne(id: string) {
    setChecked(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function bulkSet(status: ObligationStatus) {
    checked.forEach(id => setStatus(id, status))
    setChecked(new Set())
  }

  const thBase: React.CSSProperties = {
    textAlign: 'left', fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase',
    letterSpacing: '0.05em', color: 'var(--text-muted)', padding: '10px 10px',
    borderBottom: '1px solid var(--border-bright)', background: 'var(--bg-surface)',
    position: 'sticky', top: 0, zIndex: 2, whiteSpace: 'nowrap',
  }

  return (
    <div className="page" style={{ maxWidth: 1160 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Obligations</h1>
        <p className="page-sub">All compliance obligations under the DPDP Act 2023 and Rules 2025</p>
      </div>

      {flashIds.size > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', marginBottom: 12,
          background: 'var(--amber-bg)', border: '1px solid var(--amber-border)', borderRadius: 8,
        }}>
          <Target size={14} color="var(--amber-bright)" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: 12.5, color: 'var(--amber-bright)', fontWeight: 500 }}>
            Showing {flashIds.size} open {focusLabel} obligation{flashIds.size > 1 ? 's' : ''} from the risk matrix, highlighted below.
          </span>
          <button
            onClick={() => setFlashIds(new Set())}
            aria-label="Dismiss highlight"
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--amber-bright)', display: 'flex' }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Filter row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 14 }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={12} color="var(--text-muted)" style={{ position: 'absolute', left: 10 }} />
          <input
            type="text" placeholder="Search title, section, text..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 30, paddingRight: 12, paddingTop: 7, paddingBottom: 7, fontSize: 12, width: 220 }}
          />
        </div>
        {[
          { value: filterStatus, onChange: setFilterStatus, options: [['all', 'All statuses'], ['pending', 'Not started'], ['in_progress', 'In progress'], ['done', 'Done'], ['not_applicable', 'N/A']] },
          { value: filterPhase, onChange: setFilterPhase, options: [['all', 'All phases'], ['2', 'Phase 2 - 13 Nov 2026'], ['3', 'Phase 3 - 13 May 2027'], ['4', 'Phase 4 - SDF notification']] },
          { value: filterCategory, onChange: setFilterCategory, options: [['all', 'All categories'], ...categories.map(c => [c, CATEGORY_LABELS[c] ?? c] as [string, string])] },
          { value: filterPenalty, onChange: setFilterPenalty, options: [['all', 'All tiers'], ['critical', 'Critical'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']] },
        ].map((sel, i) => (
          <select key={i} value={sel.value} onChange={e => sel.onChange(e.target.value)}
            style={{ padding: '7px 10px', fontSize: 12, cursor: 'pointer' }}>
            {sel.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ))}
        <span className="tabular" style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--text-muted)' }}>
          {filtered.length} of {relevantObligations.length}
        </span>
      </div>

      {/* Bulk action bar */}
      {checked.size > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', marginBottom: 10,
          background: 'var(--teal-bg)', border: '1px solid var(--teal-border)', borderRadius: 6,
        }}>
          <span className="tabular" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--teal-bright)' }}>
            {checked.size} selected
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Set status:</span>
          {([['done', 'Done'], ['in_progress', 'In progress'], ['pending', 'Not started'], ['not_applicable', 'N/A']] as const).map(([v, l]) => (
            <button key={v} className="btn-ghost" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={() => bulkSet(v)}>{l}</button>
          ))}
          <button onClick={() => setChecked(new Set())} style={{ marginLeft: 'auto', background: 'none', border: 'none', fontSize: 11.5, color: 'var(--text-muted)', cursor: 'pointer' }}>
            Clear selection
          </button>
        </div>
      )}

      {/* Table */}
      <div className="card" style={{ overflow: 'auto', maxHeight: '72vh' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 860 }}>
          <thead>
            <tr>
              <th style={{ ...thBase, width: 34, padding: '10px 8px 10px 14px' }}>
                <input type="checkbox" checked={allVisibleChecked} onChange={toggleAll} style={{ cursor: 'pointer', accentColor: 'var(--teal)' }} aria-label="Select all visible" />
              </th>
              <th style={{ ...thBase, width: 118 }}><SortInner label="Status" k="status" /></th>
              <th style={thBase}><SortInner label="Obligation" k="title" /></th>
              <th style={{ ...thBase, width: 150 }}><SortInner label="Category" k="category" /></th>
              <th style={{ ...thBase, width: 130 }}><SortInner label="Penalty" k="tier" /></th>
              <th style={{ ...thBase, width: 108 }}><SortInner label="Phase" k="phase" /></th>
              <th style={{ ...thBase, width: 130 }}>Owner</th>
              <th style={{ ...thBase, width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8} style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No obligations match your filters.</td></tr>
            )}
            {filtered.map(o => {
              const status = (statuses[o.id] ?? 'pending') as ObligationStatus
              const isOpen = expanded === o.id
              const isHighlight = highlightId === o.id
              const isFlashing = flashIds.has(o.id)
              const obActivity = activity.filter(a => a.obligation_id === o.id).slice(0, 6)
              return (
                <ObRow
                  key={o.id}
                  ref_={isHighlight ? highlightRef : undefined}
                  o={o} status={status} isOpen={isOpen} isHighlight={isHighlight} isFlashing={isFlashing}
                  checked={checked.has(o.id)}
                  onCheck={() => toggleOne(o.id)}
                  onToggle={() => setExpanded(isOpen ? null : o.id)}
                  onStatus={s => setStatus(o.id, s)}
                  assignee={assignees[o.id] ?? ''}
                  note={notes[o.id] ?? ''}
                  onAssignee={v => setAssignee(o.id, v)}
                  onNote={v => setNote(o.id, v)}
                  obActivity={obActivity}
                />
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )

  function SortInner({ label, k }: { label: string; k: SortKey }) {
    const active = sortKey === k
    const Icon = !active ? ArrowUpDown : sortDir === 'asc' ? ArrowUp : ArrowDown
    return (
      <button
        onClick={() => toggleSort(k)}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 5, background: 'none', border: 'none',
          cursor: 'pointer', font: 'inherit', color: active ? 'var(--teal)' : 'inherit',
          textTransform: 'inherit', letterSpacing: 'inherit', padding: 0,
        }}
      >
        {label} <Icon size={11} style={{ opacity: active ? 1 : 0.5 }} />
      </button>
    )
  }
}

import type { ActivityEntry } from '@/lib/activity'
import type { Obligation } from '@/lib/supabase'

function ObRow({
  o, status, isOpen, isHighlight, isFlashing, checked, onCheck, onToggle, onStatus,
  assignee, note, onAssignee, onNote, obActivity, ref_,
}: {
  o: Omit<Obligation, 'created_at'>
  status: ObligationStatus
  isOpen: boolean
  isHighlight: boolean
  isFlashing?: boolean
  checked: boolean
  onCheck: () => void
  onToggle: () => void
  onStatus: (s: ObligationStatus) => void
  assignee: string
  note: string
  onAssignee: (v: string) => void
  onNote: (v: string) => void
  obActivity: ActivityEntry[]
  ref_?: React.Ref<HTMLTableRowElement>
}) {
  const td: React.CSSProperties = {
    padding: '9px 10px', borderBottom: '1px solid var(--border)',
    fontSize: 12.5, color: 'var(--text-secondary)', verticalAlign: 'middle',
  }
  return (
    <>
      <tr
        ref={ref_}
        data-ob={o.id}
        className={isFlashing ? 'row-flash' : undefined}
        style={{
          background: isHighlight ? 'var(--teal-bg)' : checked ? 'var(--bg-elevated)' : 'transparent',
          transition: 'background 0.3s',
        }}
      >
        <td style={{ ...td, padding: '9px 8px 9px 14px' }}>
          <input type="checkbox" checked={checked} onChange={onCheck} style={{ cursor: 'pointer', accentColor: 'var(--teal)' }} aria-label={`Select ${o.title}`} />
        </td>
        <td style={td}>
          <select
            value={status}
            onChange={e => onStatus(e.target.value as ObligationStatus)}
            className={`badge ${STATUS_BADGE[status]}`}
            style={{ cursor: 'pointer', paddingRight: 4 }}
          >
            <option value="pending">Not started</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
            <option value="not_applicable">N/A</option>
          </select>
        </td>
        <td style={{ ...td, cursor: 'pointer' }} onClick={onToggle}>
          <span style={{ display: 'block', fontWeight: 500, color: 'var(--text-primary)', marginBottom: 1 }}>{o.title}</span>
          <span className="font-mono" style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{o.section_reference}</span>
        </td>
        <td style={td}>{CATEGORY_LABELS[o.category] ?? o.category}</td>
        <td style={td}>
          <span className={`badge ${PENALTY_BADGE[o.penalty_tier]}`}>{o.penalty_amount.replace('Up to ', '')}</span>
        </td>
        <td style={{ ...td, whiteSpace: 'nowrap' }} className="tabular">
          {o.phase === 2 ? 'P2 · Nov 26' : o.phase === 3 ? 'P3 · May 27' : 'P4 · SDF'}
        </td>
        <td style={{ ...td, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 130 }}>
          {assignee || <span style={{ color: 'var(--text-muted)' }}>-</span>}
        </td>
        <td style={{ ...td, cursor: 'pointer', textAlign: 'center' }} onClick={onToggle}>
          {isOpen ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
        </td>
      </tr>
      {isOpen && (
        <tr>
          <td colSpan={8} style={{ padding: 0, borderBottom: '1px solid var(--border)' }}>
            <div style={{ padding: '16px 20px 18px', background: 'var(--bg-base)' }}>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 16, maxWidth: '90ch' }}>{o.description}</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) minmax(200px, 2fr)', gap: 12, marginBottom: obActivity.length ? 16 : 0 }} className="grid-collapse-1">
                <div>
                  <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Assignee</label>
                  <input type="text" placeholder="Name or email" value={assignee} onChange={e => onAssignee(e.target.value)} style={{ width: '100%', padding: '7px 10px', fontSize: 12 }} />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Notes</label>
                  <input type="text" placeholder="Implementation notes..." value={note} onChange={e => onNote(e.target.value)} style={{ width: '100%', padding: '7px 10px', fontSize: 12 }} />
                </div>
              </div>
              {obActivity.length > 0 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <History size={12} color="var(--text-muted)" />
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recent activity</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {obActivity.map(a => (
                      <div key={a.id} style={{ display: 'flex', gap: 8, alignItems: 'baseline', fontSize: 12 }}>
                        <span className="tabular" style={{ color: 'var(--text-muted)', flexShrink: 0, width: 64 }}>{relTime(a.at)}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {a.kind === 'status' && <>Status: {STATUS_LABELS[a.from] ?? a.from} → <strong style={{ color: 'var(--text-primary)' }}>{STATUS_LABELS[a.to] ?? a.to}</strong></>}
                          {a.kind === 'assignee' && (a.to ? <>Assigned to <strong style={{ color: 'var(--text-primary)' }}>{a.to}</strong>{a.from ? ` (was ${a.from})` : ''}</> : <>Unassigned{a.from ? ` (was ${a.from})` : ''}</>)}
                          {a.kind === 'note' && <>Notes updated</>}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export default function ObligationsPage() {
  return (
    <Suspense fallback={<div className="page"><h1 className="page-title">Obligations</h1></div>}>
      <ObligationsInner />
    </Suspense>
  )
}
