'use client'

import { usePathname } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import MobileNav from '@/components/MobileNav'
import TopBar from '@/components/TopBar'
import CommandPalette from '@/components/CommandPalette'
import { TrackrMark } from '@/components/Sidebar'
import Link from 'next/link'

import { useStore } from '@/lib/context'

// The marketing landing page (`/`) renders full-bleed with no app chrome.
// Every other route gets the sidebar / top bar / mobile nav shell.
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { hydrated } = useStore()
  const isLanding = pathname === '/'

  if (isLanding) return <>{children}</>

  return (
    <>
      <div className="mobile-header">
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
          <TrackrMark size={28} />
          <div style={{ fontSize: 19, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.035em', lineHeight: 1, fontFamily: 'var(--font-brand)' }}>Trackr</div>
        </Link>
      </div>

      <div className="app-layout">
        <Sidebar />
        <main className="app-main">
          {/* Until localStorage hydrates, page content would render the default
              blank organisation for a frame; hold it back to avoid the flash. */}
          {hydrated ? (
            <>
              <TopBar />
              {children}
            </>
          ) : null}
        </main>
      </div>

      <MobileNav />
      <CommandPalette />
    </>
  )
}
