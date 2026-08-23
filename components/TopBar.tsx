'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Sun, Moon, FlaskConical } from 'lucide-react'
import NotificationFeed from '@/components/NotificationFeed'
import { useStore } from '@/lib/context'
import { useTheme } from '@/lib/theme'

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default function TopBar() {
  const { activeClient, isDemo, startFresh } = useStore()
  const { theme, toggleTheme } = useTheme()
  const [query, setQuery] = useState('')
  const [confirmingFresh, setConfirmingFresh] = useState(false)
  const router = useRouter()

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    router.push(q ? `/obligations?q=${encodeURIComponent(q)}` : '/obligations')
  }

  function handleStartFresh() {
    if (!confirmingFresh) {
      setConfirmingFresh(true)
      return
    }
    startFresh()
    setConfirmingFresh(false)
    router.push('/dashboard')
  }

  return (
    <>
      {isDemo && (
        <div className="sample-banner">
          <FlaskConical size={14} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>
            You&apos;re viewing <strong>Meridian Health Labs</strong>, a sample organisation with pre-filled data.
          </span>
          {confirmingFresh ? (
            <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 11.5 }}>Delete sample data?</span>
              <button onClick={handleStartFresh}>Yes, start fresh</button>
              <button onClick={() => setConfirmingFresh(false)} style={{ background: 'transparent', color: 'inherit', border: '1px solid currentColor' }}>Keep it</button>
            </span>
          ) : (
            <button onClick={handleStartFresh}>Start fresh</button>
          )}
        </div>
      )}

      <div className="top-bar">
        <form className="top-search" onSubmit={handleSearch}>
          <Search size={13} />
          <input
            type="text"
            placeholder="Search obligations..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </form>

        <button
          type="button"
          className="top-icon-btn"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <NotificationFeed />

        <div className="top-avatar" title={activeClient.name}>
          {getInitials(activeClient.name)}
        </div>
      </div>
    </>
  )
}
