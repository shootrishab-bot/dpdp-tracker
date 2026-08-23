
import { ExternalLink, Mail, BookOpen, Code2, Award, GraduationCap, Compass } from 'lucide-react'

export default function CreatorPage() {
  return (
    <div className="page" style={{ maxWidth: 720 }}>
      <div style={{ marginBottom: 32 }}>
        <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--teal)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Built by</p>
        <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: 34, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.01em', marginBottom: 8 }}>Rishab Ramakrishna</h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          Fresh graduate in BBA LLB (Hons.) from Jindal Global Law School, specialising in Technology Law, Data Privacy and Commercial Contracts. Also a self-taught builder of legal tech tools.
        </p>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <GraduationCap size={14} color="var(--teal)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Education</span>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 3 }}>B.B.A. LL.B. (Hons.)</p>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Jindal Global Law School (JGLS) - Aug 2021 to Jun 2026 - CGPA 7/8</p>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
      <div className="card" style={{ padding: 20, background: 'var(--teal-bg)', borderColor: 'var(--teal-border)' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--teal-bright)', marginBottom: 14 }}>Get in touch</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {[
            { icon: Mail, label: 'rishab.ramakrishna.17@gmail.com', href: 'mailto:rishab.ramakrishna.17@gmail.com' },            { icon: ExternalLink, label: "LinkedIn", href: "https://www.linkedin.com/in/rishab-ramakrishna" },
          ].map(({ icon: Icon, label, href }) => (
            <a key={href} href={href} target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noreferrer' : undefined}
              style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: 'var(--teal-bright)', textDecoration: 'none' }}>
              <Icon size={13} />{label}
            </a>
          ))}
        </div>
      </div>
      </div>

      <div className="card" style={{ padding: 24, marginBottom: 16 }}>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 14 }}>
          I built Trackr and Deviate because I wanted to understand legal tech from the inside out, not just write about it. Both apps were built from scratch using VS Code, Cursor, and Claude - without a formal engineering background. The process gave me a practical lens on the intersection of law and technology that coursework alone could not have provided.
        </p>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
          Trackr tracks phased DPDP Act 2023 compliance obligations, breach notification timelines, rights requests, and SDF designation risk. Deviate is an AI-powered contract risk assessment tool for commercial negotiations. Both are live and free to use.
        </p>
      </div>

      {/* Case study: how Trackr came to be */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Compass size={14} color="var(--teal)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>The case study behind Trackr</span>
        </div>
        <div className="card" style={{ padding: 22 }}>
          {[
            {
              q: 'The question that started it',
              a: 'When MeitY notified the DPDP Rules in November 2025, it published two gazette notifications on the same day with three different commencement dates spread across eighteen months. Most coverage collapsed this into "the law is here." The actual question a business needs answered is narrower: which specific obligations bind me, from which date, at what penalty? Trackr is that question turned into software.',
            },
            {
              q: 'What was genuinely hard',
              a: 'Not the code. The hard part was reading the Act, the Rules, and the Enforcement Notification against each other and committing to one defensible mapping of every obligation to its provision, its commencement phase, and its penalty tier under the Schedule to the Act, including being honest where timelines have simply not been prescribed yet instead of inventing deadlines.',
            },
            {
              q: 'What v2 changed',
              a: 'Version 1 proved the register. Version 2 rebuilt the product around how compliance work actually happens: a dense sortable register with bulk updates and per-obligation activity history, a score trend over time, a risk matrix, a notification feed for statutory clocks, backup and restore, and a report a compliance officer could put in front of a board.',
            },
          ].map(item => (
            <div key={item.q} style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{item.q}</p>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.75 }}>{item.a}</p>
            </div>
          ))}
          <p style={{ fontSize: 11.5, color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: 12, marginTop: 4 }}>
            Stack: Next.js 16, React 19, TypeScript, Tailwind 4. Client-side only; all data stays in the browser.
          </p>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Code2 size={14} color="var(--teal)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Legal Tech Products</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Trackr</span>
              <span className="badge badge-teal">This app</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              DPDP Act 2023 compliance tracker with phased commencement timers, breach notification logs, rights request tracking, and SDF assessment. Built for law firms tracking multiple clients.
            </p>
          </div>
          <div className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Deviate</span>
              <a href="https://deviate-contracts-five.vercel.app/" target="_blank" rel="noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--teal)', textDecoration: 'none' }}>
                Visit <ExternalLink size={10} />
              </a>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              AI-powered contract risk assessment tool for commercial negotiations. Batch analysis, configurable playbook, clause-level risk flagging, and Word export.
            </p>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <BookOpen size={14} color="var(--teal)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Research and Publications</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            {
              title: 'Beyond Privacy: Framing Coercive Data Collection as Antitrust Harm in CCI v. Meta Platforms',
              venue: 'Indian Journal of Law and Legal Research (IJLLR)',
              href: 'https://www.ijllr.com/post/beyond-privacy-framing-coercive-data-collection-as-antitrust-harm-in-cci-v-meta-platforms',
            },
            {
              title: 'Virtual Asset Regulation Report - Digital Asset Classification Under the FIT21 Act',
              venue: 'PYOR - distributed to industry stakeholders and high value investors',
              href: 'https://assets.pyor.xyz/publications/classification-of-digital-assets.pdf',
            },
          ].map(p => (
            <div key={p.title} className="card" style={{ padding: 16 }}>
              <a href={p.href} target="_blank" rel="noreferrer"
                style={{ fontSize: 13, fontWeight: 500, color: 'var(--teal)', textDecoration: 'none', display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 4 }}>
                <ExternalLink size={12} style={{ flexShrink: 0, marginTop: 2 }} />
                {p.title}
              </a>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 18 }}>{p.venue}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Award size={14} color="var(--teal)" />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Fellowship and Training</span>
        </div>
        <div className="card" style={{ padding: 18, marginBottom: 10 }}>
          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>International Technology Law Research Fellowship</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>2nd South Asian Technology Law Conclave (SATLC), 2026 - Centre for Development of Intellectual Property and Research (CDIPR)</p>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 10 }}>Specialised courses</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[
              'Regulation of Artificial Intelligence',
              'Data Platforms and Competition Law',
              'EU Data Protection Frameworks in Asia',
              'Fintech Law Fundamentals (Falcon Legal)',
              'Law, Technology and Society in the Digital Age',
            ].map(c => <span key={c} className="badge badge-na" style={{ fontSize: 10 }}>{c}</span>)}
          </div>
        </div>
      </div>

    </div>
  )
}
