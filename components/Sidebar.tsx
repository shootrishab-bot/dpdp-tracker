'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, ListChecks, CalendarDays, ShieldAlert,
  AlertTriangle, Settings, Users, Shield, FileText, Timer,
  BookOpen, ChevronDown, Plus, Check, Trash2, Building2,
} from 'lucide-react'
import { useStore } from '@/lib/context'
import { useState, useRef, useEffect, useId } from 'react'

const nav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/obligations', label: 'Obligations', icon: ListChecks },
  { href: '/commencement', label: 'Commencement', icon: Timer },
  { href: '/timeline', label: 'Timeline', icon: CalendarDays },
  { href: '/risk', label: 'Risk & Penalties', icon: ShieldAlert },
  { href: '/rights', label: 'Rights Requests', icon: Users },
  { href: '/breaches', label: 'Breach Log', icon: AlertTriangle },
  { href: '/sdf', label: 'SDF Assessment', icon: Shield },
  { href: '/audit', label: 'Audit Export', icon: FileText },
  { href: '/about', label: 'About & Playbook', icon: BookOpen },
  { href: '/creator', label: 'About the Creator', icon: Users },
  { href: '/settings', label: 'Settings', icon: Settings },
]

// Trackr logo mark — hexagonal shield with circuit line
function TrackrMark({ size = 32 }: { size?: number }) {
  // The mark renders in several places at once (sidebar, mobile header,
  // landing nav). A shared gradient id would collide and blank the fill,
  // so each instance gets its own.
  const gradId = `trackr-grad-${useId().replace(/:/g, '')}`
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3b82f6"/>
          <stop offset="1" stopColor="#1d4ed8"/>
        </linearGradient>
      </defs>
      {/* Ground */}
      <rect width="32" height="32" rx="9" fill={`url(#${gradId})`}/>
      {/* Shield outline */}
      <path d="M16 4L6.5 8V15.2C6.5 20.6 10.5 25.4 16 26.7C21.5 25.4 25.5 20.6 25.5 15.2V8L16 4Z"
        fill="rgba(255,255,255,0.14)" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round"/>
      {/* Hourglass */}
      <path d="M12 10.5H20L16.4 14.9H15.6L12 10.5Z" fill="#ffffff"/>
      <path d="M12 21.5H20L16.4 17.1H15.6L12 21.5Z" fill="#ffffff" fillOpacity="0.8"/>
      <rect x="11.6" y="9.6" width="8.8" height="1.3" rx="0.65" fill="#ffffff"/>
      <rect x="11.6" y="21.1" width="8.8" height="1.3" rx="0.65" fill="#ffffff"/>
      <circle cx="16" cy="16" r="1.15" fill="#ffffff"/>
    </svg>
  )
}

export { TrackrMark }

export default function Sidebar() {
  const pathname = usePathname()
  const { clients, activeClientId, activeClient, isSdf, score, switchClient, addClient, deleteClient } = useStore()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [addingNew, setAddingNew] = useState(false)
  const [newName, setNewName] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
        setAddingNew(false)
        setConfirmDelete(null)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleAddClient() {
    if (!newName.trim()) return
    addClient(newName.trim())
    setNewName('')
    setAddingNew(false)
    setDropdownOpen(false)
  }

  const isDefault = activeClient.name === 'Your Organisation' || activeClient.name === 'My Organisation'
  const scoreColor = score >= 80 ? 'var(--teal-bright)' : score >= 50 ? 'var(--amber-bright)' : 'var(--red-bright)'
  const scoreFill = score >= 80 ? 'var(--teal)' : score >= 50 ? 'var(--amber)' : 'var(--red)'
  const scoreLabel = score >= 80 ? 'On track' : score >= 50 ? 'Needs attention' : 'Critical attention required'

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, height: '100vh', width: 240,
      background: 'var(--bg-surface)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', zIndex: 10,
    }}>
      {/* Logo */}
      <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid var(--border)' }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12, textDecoration: 'none' }}>
          <TrackrMark size={30} />
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.035em', lineHeight: 1, fontFamily: 'var(--font-brand)' }}>Trackr</span>
            <span className="tabular" style={{ fontSize: 9.5, fontWeight: 700, color: '#fff', background: 'var(--teal)', padding: '2px 6px', borderRadius: 5, letterSpacing: '0.03em', lineHeight: 1 }}>v2</span>
          </div>
        </Link>

        {/* Client switcher */}
        <div ref={dropdownRef} style={{ position: 'relative' }}>
          <button
            onClick={() => { setDropdownOpen(o => !o); setAddingNew(false); setConfirmDelete(null) }}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10,
              padding: '7px 10px', cursor: 'pointer', gap: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
              <Building2 size={12} color="var(--teal)" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: isDefault ? 'var(--text-muted)' : 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>
                {activeClient.name}
              </span>
            </div>
            <ChevronDown size={12} color="var(--text-muted)" style={{ flexShrink: 0, transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
          </button>

          {isSdf && (
            <span className="badge badge-purple" style={{ fontSize: 9, marginTop: 5, display: 'inline-block' }}>Significant Data Fiduciary</span>
          )}

          {dropdownOpen && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4,
              background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10,
              zIndex: 100, overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            }}>
              <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                {clients.map(c => (
                  <div key={c.id} style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
                    background: c.id === activeClientId ? 'var(--teal-bg)' : 'transparent',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    <button
                      onClick={() => { switchClient(c.id); setDropdownOpen(false) }}
                      style={{ flex: 1, textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', minWidth: 0 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {c.id === activeClientId && <Check size={11} color="var(--teal)" style={{ flexShrink: 0 }} />}
                        <span style={{ fontSize: 12, color: c.id === activeClientId ? 'var(--teal-bright)' : 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.name}
                        </span>
                      </div>
                      {c.is_sdf && <span style={{ fontSize: 9, color: 'var(--purple)', marginLeft: c.id === activeClientId ? 17 : 0 }}>SDF</span>}
                    </button>
                    {clients.length > 1 && (
                      confirmDelete === c.id ? (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button onClick={() => { deleteClient(c.id); setConfirmDelete(null); setDropdownOpen(false) }}
                            style={{ fontSize: 10, color: '#fca5a5', background: 'none', border: 'none', cursor: 'pointer' }}>Delete</button>
                          <button onClick={() => setConfirmDelete(null)}
                            style={{ fontSize: 10, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>Cancel</button>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmDelete(c.id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2, flexShrink: 0 }}>
                          <Trash2 size={11} />
                        </button>
                      )
                    )}
                  </div>
                ))}
              </div>
              {addingNew ? (
                <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border)' }}>
                  <input autoFocus type="text" placeholder="Client / firm name" value={newName}
                    onChange={e => setNewName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddClient(); if (e.key === 'Escape') setAddingNew(false) }}
                    style={{ width: '100%', padding: '6px 8px', fontSize: 12, marginBottom: 6, borderRadius: 6 }} />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn-primary" onClick={handleAddClient} style={{ flex: 1, padding: '5px 0', fontSize: 11 }}>Add</button>
                    <button className="btn-ghost" onClick={() => { setAddingNew(false); setNewName('') }} style={{ flex: 1, padding: '5px 0', fontSize: 11 }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setAddingNew(true)}
                  style={{ width: '100%', padding: '9px 12px', display: 'flex', alignItems: 'center', gap: 7, background: 'none', border: 'none', cursor: 'pointer', borderTop: '1px solid var(--border)' }}>
                  <Plus size={12} color="var(--teal)" />
                  <span style={{ fontSize: 12, color: 'var(--teal)' }}>Add client</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto' }}>
        {nav.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className={`sidebar-link ${pathname === href ? 'active' : ''}`}>
            <Icon size={14} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {/* Score */}
      <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
          <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Compliance score</span>
          <span style={{ fontSize: 15, fontWeight: 700, color: scoreColor }}>{score}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${score}%`, background: scoreFill }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          <span style={{ fontSize: 10.5, color: scoreColor, fontWeight: 500 }}>{scoreLabel}</span>
          <Link href="/dashboard" style={{ fontSize: 10.5, color: 'var(--teal-bright)', textDecoration: 'none' }}>View dashboard →</Link>
        </div>
      </div>
    </aside>
  )
}
