'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useStore } from '@/lib/context'
import { useTheme } from '@/lib/theme'
import { CATEGORY_LABELS } from '@/lib/obligations-data'
import {
  LayoutDashboard, ListChecks, Timer, CalendarDays, ShieldAlert, Users,
  AlertTriangle, Shield, FileText, BookOpen, Settings, Search,
  SunMoon, CornerDownLeft, Keyboard,
} from 'lucide-react'

interface Command {
  id: string
  group: 'Pages' | 'Actions' | 'Obligations'
  label: string
  hint?: string
  icon: React.ComponentType<{ size?: number | string; color?: string }>
  run: () => void
}

const SHORTCUTS: Array<[string, string]> = [
  ['Ctrl K', 'Open the command palette'],
  ['?', 'Show keyboard shortcuts'],
  ['G then D', 'Go to Dashboard'],
  ['G then O', 'Go to Obligations'],
  ['G then T', 'Go to Timeline'],
  ['G then R', 'Go to Risk & Penalties'],
  ['G then S', 'Go to Settings'],
  ['Esc', 'Close dialogs'],
]

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const pendingG = useRef(false)
  const router = useRouter()
  const { relevantObligations } = useStore()
  const { toggleTheme } = useTheme()

  const go = useCallback((href: string) => {
    setOpen(false)
    setQuery('')
    router.push(href)
  }, [router])

  const commands: Command[] = useMemo(() => [
    { id: 'p-dash', group: 'Pages', label: 'Dashboard', icon: LayoutDashboard, run: () => go('/dashboard') },
    { id: 'p-obl', group: 'Pages', label: 'Obligations', icon: ListChecks, run: () => go('/obligations') },
    { id: 'p-comm', group: 'Pages', label: 'Commencement timers', icon: Timer, run: () => go('/commencement') },
    { id: 'p-time', group: 'Pages', label: 'Timeline', icon: CalendarDays, run: () => go('/timeline') },
    { id: 'p-risk', group: 'Pages', label: 'Risk & Penalties', icon: ShieldAlert, run: () => go('/risk') },
    { id: 'p-rights', group: 'Pages', label: 'Rights Requests', icon: Users, run: () => go('/rights') },
    { id: 'p-breach', group: 'Pages', label: 'Breach Log', icon: AlertTriangle, run: () => go('/breaches') },
    { id: 'p-sdf', group: 'Pages', label: 'SDF Assessment', icon: Shield, run: () => go('/sdf') },
    { id: 'p-audit', group: 'Pages', label: 'Audit Export', icon: FileText, run: () => go('/audit') },
    { id: 'p-about', group: 'Pages', label: 'About & Playbook', icon: BookOpen, run: () => go('/about') },
    { id: 'p-set', group: 'Pages', label: 'Settings', icon: Settings, run: () => go('/settings') },
    { id: 'a-theme', group: 'Actions', label: 'Toggle light / dark theme', icon: SunMoon, run: () => { setOpen(false); toggleTheme() } },
    { id: 'a-breach', group: 'Actions', label: 'Log a breach', icon: AlertTriangle, run: () => go('/breaches') },
    { id: 'a-rights', group: 'Actions', label: 'Log a rights request', icon: Users, run: () => go('/rights') },
    { id: 'a-export', group: 'Actions', label: 'Export compliance report', icon: FileText, run: () => go('/audit') },
    { id: 'a-keys', group: 'Actions', label: 'Keyboard shortcuts', icon: Keyboard, run: () => { setOpen(false); setShortcutsOpen(true) } },
    ...relevantObligations.map(o => ({
      id: `o-${o.id}`,
      group: 'Obligations' as const,
      label: o.title,
      hint: `${o.section_reference} · ${CATEGORY_LABELS[o.category] ?? o.category}`,
      icon: ListChecks,
      run: () => go(`/obligations?highlight=${o.id}`),
    })),
  ], [go, toggleTheme, relevantObligations])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands.filter(c => c.group !== 'Obligations').slice(0, 12)
    const words = q.split(/\s+/)
    return commands
      .filter(c => {
        const hay = (c.label + ' ' + (c.hint ?? '')).toLowerCase()
        return words.every(w => hay.includes(w))
      })
      .slice(0, 14)
  }, [commands, query])

  // Global keybindings
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement
      const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setShortcutsOpen(false)
        setSelected(0)
        setOpen(o => !o)
        return
      }
      if (typing) return

      if (e.key === '?' && !open) {
        e.preventDefault()
        setShortcutsOpen(s => !s)
        return
      }
      if (e.key === 'Escape') {
        setOpen(false)
        setShortcutsOpen(false)
        return
      }
      // g-then-letter navigation
      if (e.key.toLowerCase() === 'g' && !open) {
        pendingG.current = true
        setTimeout(() => { pendingG.current = false }, 900)
        return
      }
      if (pendingG.current && !open) {
        const map: Record<string, string> = {
          d: '/dashboard', o: '/obligations', t: '/timeline', r: '/risk', s: '/settings',
        }
        const href = map[e.key.toLowerCase()]
        if (href) {
          pendingG.current = false
          router.push(href)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, router])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30)
  }, [open])

  const activeIdx = Math.min(selected, Math.max(0, filtered.length - 1))

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected(s => Math.min(s + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected(s => Math.max(s - 1, 0))
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault()
      filtered[activeIdx].run()
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${activeIdx}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeIdx])

  if (!open && !shortcutsOpen) return null

  const overlayStyle: React.CSSProperties = {
    position: 'fixed', inset: 0, background: 'rgba(20,18,14,0.4)', zIndex: 200,
    display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '14vh',
  }

  if (shortcutsOpen) {
    return (
      <div style={overlayStyle} onClick={() => setShortcutsOpen(false)}>
        <div
          role="dialog" aria-label="Keyboard shortcuts"
          onClick={e => e.stopPropagation()}
          style={{
            width: 380, maxWidth: '92vw', background: 'var(--bg-surface)',
            border: '1px solid var(--border-bright)', borderRadius: 8,
            boxShadow: '0 16px 48px rgba(0,0,0,0.25)', padding: '18px 20px',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>Keyboard shortcuts</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {SHORTCUTS.map(([keys, what]) => (
              <div key={keys} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{what}</span>
                <kbd className="font-mono" style={{
                  fontSize: 11, color: 'var(--text-primary)', background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-bright)', borderRadius: 4, padding: '2px 7px',
                }}>{keys}</kbd>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  let lastGroup = ''
  return (
    <div style={overlayStyle} onClick={() => setOpen(false)}>
      <div
        role="dialog" aria-label="Command palette"
        onClick={e => e.stopPropagation()}
        style={{
          width: 520, maxWidth: '94vw', background: 'var(--bg-surface)',
          border: '1px solid var(--border-bright)', borderRadius: 8,
          boxShadow: '0 16px 48px rgba(0,0,0,0.25)', overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px', borderBottom: '1px solid var(--border)' }}>
          <Search size={15} color="var(--text-muted)" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setSelected(0) }}
            onKeyDown={onInputKey}
            placeholder="Search pages, obligations, actions..."
            style={{ flex: 1, background: 'none', border: 'none', fontSize: 14, color: 'var(--text-primary)' }}
          />
          <kbd className="font-mono" style={{ fontSize: 10, color: 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: 4, padding: '1px 6px' }}>Esc</kbd>
        </div>
        <div ref={listRef} style={{ maxHeight: 380, overflowY: 'auto', padding: '6px 0' }}>
          {filtered.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--text-muted)', padding: '18px 16px' }}>Nothing matches &ldquo;{query}&rdquo;.</p>
          )}
          {filtered.map((c, i) => {
            const header = c.group !== lastGroup ? c.group : null
            lastGroup = c.group
            return (
              <div key={c.id}>
                {header && (
                  <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '8px 16px 4px' }}>{header}</div>
                )}
                <button
                  data-idx={i}
                  onClick={c.run}
                  onMouseEnter={() => setSelected(i)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 11, width: '100%',
                    padding: '9px 16px', border: 'none', cursor: 'pointer', textAlign: 'left',
                    background: i === activeIdx ? 'var(--teal-bg)' : 'transparent',
                  }}
                >
                  <c.icon size={14} color={i === activeIdx ? 'var(--teal)' : 'var(--text-muted)'} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 13, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.label}</span>
                    {c.hint && <span style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.hint}</span>}
                  </span>
                  {i === activeIdx && <CornerDownLeft size={12} color="var(--text-muted)" />}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
