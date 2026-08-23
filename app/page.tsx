'use client'

import Link from 'next/link'
import Image from 'next/image'
import { TrackrMark } from '@/components/Sidebar'
import { OBLIGATIONS } from '@/lib/obligations-data'
import { RULE_COMMENCEMENT, getCountdown } from '@/lib/commencement'
import {
  ArrowRight, ListChecks, Timer, ShieldAlert, Users,
  FileText, Scale, BookOpen,
} from 'lucide-react'
import { useEffect, useState } from 'react'

const STANDARD_COUNT = OBLIGATIONS.filter(o => !o.applies_to_sdf_only).length
const TOTAL_COUNT = OBLIGATIONS.length

export default function LandingPage() {
  const [days, setDays] = useState<number | null>(null)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only value; reading it during render would break SSR hydration
    setDays(getCountdown(RULE_COMMENCEMENT.eighteenMonths).days)
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      {/* Nav */}
      <header style={{
        maxWidth: 1080, margin: '0 auto', padding: '20px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <TrackrMark size={30} />
          <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.035em', fontFamily: 'var(--font-brand)' }}>Trackr</span>
        </div>
        <nav style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <Link href="/about" style={{ fontSize: 13, color: 'var(--text-secondary)', textDecoration: 'none' }}>Playbook</Link>
          <Link href="/creator" style={{ fontSize: 13, color: 'var(--text-secondary)', textDecoration: 'none' }}>About</Link>
          <Link href="/dashboard" className="btn-primary" style={{ textDecoration: 'none', padding: '8px 16px' }}>
            Open the tracker
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '72px 24px 56px' }}>
        <div style={{ maxWidth: 640 }}>
          <h1 style={{
            fontFamily: 'var(--font-brand)', fontWeight: 800,
            fontSize: 'clamp(36px, 5.2vw, 56px)', lineHeight: 1.1,
            letterSpacing: '-0.015em', color: 'var(--text-primary)',
            marginBottom: 20, textWrap: 'balance',
          }}>
            India&apos;s data protection law has a deadline. Track your way to it.
          </h1>
          <p style={{ fontSize: 17, color: 'var(--text-secondary)', lineHeight: 1.65, maxWidth: '56ch', marginBottom: 28 }}>
            Trackr maps every obligation under the DPDP Act 2023 and Rules 2025 to its statutory deadline, penalty exposure, and current status. Built for the firms and teams that have to be ready by 13 May 2027.
          </p>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <Link href="/dashboard" className="btn-primary cta-hero" style={{
              textDecoration: 'none', padding: '16px 32px', fontSize: 17, fontWeight: 700,
              display: 'inline-flex', alignItems: 'center', gap: 10, borderRadius: 10,
            }}>
              Open the live demo <ArrowRight size={19} />
            </Link>
            <span style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Pre-loaded with a sample organisation.<br />No signup, nothing to install.
            </span>
          </div>
        </div>

        {/* Stat strip: real statutory facts, not marketing numbers */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 1, background: 'var(--border)', border: '1px solid var(--border)',
          borderRadius: 8, overflow: 'hidden', marginTop: 64,
        }}>
          {[
            { big: `${STANDARD_COUNT}`, small: `obligations tracked (${TOTAL_COUNT} for Significant Data Fiduciaries)` },
            { big: '₹250 crore', small: 'maximum penalty under the Schedule to the DPDP Act 2023' },
            { big: days !== null ? `${days} days` : '·', small: 'until all substantive obligations commence, 13 May 2027' },
            { big: '72 hours', small: 'statutory window for detailed breach reports to the Board' },
          ].map(s => (
            <div key={s.small} style={{ background: 'var(--bg-surface)', padding: '22px 20px' }}>
              <div className="tabular" style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em', marginBottom: 4 }}>{s.big}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{s.small}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Product screenshots: real captures of the running app, not mockups */}
      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '8px 24px 64px' }}>
        <h2 style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: 28, color: 'var(--text-primary)', marginBottom: 8, letterSpacing: '-0.01em' }}>
          A look inside
        </h2>
        <p style={{ fontSize: 14.5, color: 'var(--text-secondary)', maxWidth: '60ch', marginBottom: 28 }}>
          Screens from the live demo, showing the sample organisation part-way through its compliance programme.
        </p>

        {/* Lead shot */}
        <figure style={{ margin: 0, marginBottom: 20 }}>
          <div style={{
            border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden',
            background: 'var(--bg-surface)', boxShadow: 'var(--shadow-pop)',
          }}>
            <Image
              src="/screenshots/dashboard.jpg"
              alt="Trackr dashboard: a compliance score dial reading 62 percent, a list of critical obligations not yet started with their penalty exposure, the next statutory deadline, and a 90-day score trend chart."
              width={1504}
              height={754}
              priority
              sizes="(max-width: 1080px) 100vw, 1032px"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
          <figcaption style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 10 }}>
            The dashboard: score, critical gaps, next deadline, and progress over time in one view.
          </figcaption>
        </figure>

        {/* Supporting pair */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
          {[
            {
              src: '/screenshots/obligations.jpg',
              alt: 'The obligations register as a dense sortable table, with status dropdowns, category, penalty tier, commencement phase and assigned owner for each of the 29 obligations.',
              caption: 'The register: every duty with its citation, penalty tier, phase and owner.',
            },
            {
              src: '/screenshots/commencement.jpg',
              alt: 'Commencement timers page showing Phase 1 already in force and a live flip-clock countdown to the Phase 2 Consent Manager registration deadline on 13 November 2026.',
              caption: 'Commencement: live countdowns to each statutory deadline.',
            },
          ].map(shot => (
            <figure key={shot.src} style={{ margin: 0 }}>
              <div style={{
                border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden',
                background: 'var(--bg-surface)', boxShadow: 'var(--shadow-card)',
              }}>
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={1504}
                  height={754}
                  sizes="(max-width: 720px) 100vw, 506px"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
              <figcaption style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 10 }}>
                {shot.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* What it does */}
      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '24px 24px 64px' }}>
        <h2 style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: 28, color: 'var(--text-primary)', marginBottom: 8, letterSpacing: '-0.01em' }}>
          One register, every duty
        </h2>
        <p style={{ fontSize: 14.5, color: 'var(--text-secondary)', maxWidth: '60ch', marginBottom: 32 }}>
          Each obligation carries its exact section and rule citation, penalty tier, and commencement phase, so the register holds up in front of counsel, not just a standup.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
          {[
            {
              icon: ListChecks, title: 'Obligation register',
              body: `${STANDARD_COUNT} duties from notice and consent through cross-border transfer, each with status, owner, notes, and the provision it comes from.`,
            },
            {
              icon: Timer, title: 'Statutory countdowns',
              body: 'Live timers to each commencement date from the November 2025 gazette notifications. Phase 2 and Phase 3 deadlines, counted to the hour.',
            },
            {
              icon: ShieldAlert, title: 'Breach clock',
              body: 'Two-stage Board notification tracking under Rule 7: preliminary without delay, detailed within 72 hours, with the clock visible per incident.',
            },
            {
              icon: Users, title: 'Rights requests',
              body: 'Log access, correction, erasure, nomination and grievance requests with day-counters, so nothing quietly ages past reasonable.',
            },
            {
              icon: Scale, title: 'SDF assessment',
              body: 'A six-factor walkthrough of Section 10(1) that flags whether Significant Data Fiduciary designation is a live risk for you.',
            },
            {
              icon: FileText, title: 'Board-ready export',
              body: 'A typeset compliance report with the executive summary, full register, and incident logs, generated from your live data.',
            },
          ].map(f => (
            <div key={f.title} className="card" style={{ padding: '22px 22px 24px' }}>
              <div className="icon-tile" style={{ background: 'var(--teal-bg)', border: '1px solid var(--teal-border)', marginBottom: 14 }}>
                <f.icon size={16} color="var(--teal)" />
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* The playbook pitch */}
      <section style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', padding: '56px 24px', display: 'flex', gap: 40, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 380px' }}>
            <h2 style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: 26, color: 'var(--text-primary)', marginBottom: 10, letterSpacing: '-0.01em' }}>
              The homework is included
            </h2>
            <p style={{ fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '58ch', marginBottom: 18 }}>
              Behind the tracker sits a provision-by-provision playbook of the Act and Rules: commencement analysis of the gazette notifications, every penalty in the Schedule to the Act, and honest notes on what has not been prescribed yet. Written as a working reference, not a summary of a summary.
            </p>
            <Link href="/about" style={{ fontSize: 13.5, color: 'var(--teal)', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <BookOpen size={15} /> Read the playbook <ArrowRight size={13} />
            </Link>
          </div>
          <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              ['Phase 1 · In force', 'Board constitution, definitions', '13 November 2025'],
              ['Phase 2', 'Consent Manager registration', '13 November 2026'],
              ['Phase 3', 'All substantive obligations', '13 May 2027'],
            ].map(([phase, what, date], i) => (
              <div key={phase} style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px',
                background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 6,
                opacity: i === 0 ? 0.65 : 1,
              }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: i === 0 ? 'var(--green)' : 'var(--teal)', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)' }}>{phase}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{what}</div>
                </div>
                <span className="tabular" style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{date}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)' }}>
        <div style={{
          maxWidth: 1080, margin: '0 auto', padding: '28px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
        }}>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: '58ch', lineHeight: 1.6 }}>
            Trackr is a compliance working tool, not legal advice. Built by Rishab Ramakrishna. Sources: DPDP Act 2023 (No. 22 of 2023), DPDP Rules 2025 (G.S.R. 846(E), 13 November 2025), and the MeitY notification of 13 November 2025 bringing provisions of the Act into force under Section 1(2).
          </p>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <Link href="/creator" style={{ fontSize: 12.5, color: 'var(--text-secondary)', textDecoration: 'none' }}>About the creator</Link>
            <Link href="/dashboard" style={{ fontSize: 12.5, color: 'var(--teal)', textDecoration: 'none', fontWeight: 600 }}>Open the tracker →</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
