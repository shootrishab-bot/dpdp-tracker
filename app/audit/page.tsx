'use client'

import { useStore } from '@/lib/context'
import { parseMoment, GRIEVANCE_RESPONSE_DAYS } from '@/lib/utils'
import { CATEGORY_LABELS } from '@/lib/obligations-data'
import { Download, FileDown, CheckCircle2, Circle, AlertTriangle } from 'lucide-react'

function buildReportHtml(data: ReturnType<typeof useStore>, CATEGORY_LABELS: Record<string, string>) {
  const { orgName, isSdf, score, complianceStats, relevantObligations, statuses, notes, assignees, rights, breaches } = data

  const now = new Date()
  const dateStr = now.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

  const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>DPDP Compliance Audit Report - ${orgName}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Serif:wght@500;600&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  :root {
    --paper: #f6f5f1; --card: #ffffff; --ink: #1c1b18; --ink-soft: #57534a; --ink-faint: #8a8578;
    --rule: #ddd9cd; --rule-strong: #1c1b18; --accent: #1c4b8f;
    --red: #a83226; --amber: #ad6f0a; --green: #1c6b52;
  }
  body { font-family: 'IBM Plex Sans', -apple-system, sans-serif; font-size: 12px; color: var(--ink); line-height: 1.55; background: var(--paper); }
  .page { padding: 52px 48px; max-width: 820px; margin: 0 auto; background: var(--paper); }
  .header { border-bottom: 2px solid var(--rule-strong); padding-bottom: 26px; margin-bottom: 36px; }
  .logo-row { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
  .logo { font-size: 10.5px; color: var(--ink-faint); font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; }
  h1 { font-family: 'IBM Plex Serif', Georgia, serif; font-size: 30px; font-weight: 600; color: var(--ink); margin-bottom: 6px; letter-spacing: -0.01em; }
  .subtitle { font-size: 13px; color: var(--ink-soft); }
  .meta { display: flex; gap: 32px; margin-top: 20px; flex-wrap: wrap; }
  .meta-item { font-size: 10.5px; color: var(--ink-faint); font-family: 'IBM Plex Mono', monospace; text-transform: uppercase; letter-spacing: 0.05em; }
  .meta-item strong { color: var(--ink); display: block; font-size: 13px; font-family: 'IBM Plex Sans', sans-serif; text-transform: none; letter-spacing: 0; margin-bottom: 2px; }
  .section { margin-bottom: 36px; }
  .section-title { font-family: 'IBM Plex Serif', Georgia, serif; font-size: 17px; font-weight: 600; color: var(--ink); margin-bottom: 14px; padding-bottom: 7px; border-bottom: 1px solid var(--rule); }
  .score-row { display: flex; gap: 1px; background: var(--rule); border: 1px solid var(--rule); border-radius: 6px; overflow: hidden; margin-bottom: 20px; }
  .score-card { flex: 1; background: var(--card); padding: 15px 16px; }
  .score-label { font-size: 9.5px; color: var(--ink-faint); text-transform: uppercase; letter-spacing: 0.07em; margin-bottom: 5px; }
  .score-value { font-size: 23px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .score-main { font-size: 34px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; background: var(--card); border: 1px solid var(--rule); border-radius: 6px; overflow: hidden; }
  th { padding: 9px 10px; text-align: left; font-weight: 600; color: var(--ink-faint); font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1.5px solid var(--rule-strong); background: var(--card); }
  td { padding: 9px 10px; border-bottom: 1px solid var(--rule); vertical-align: top; }
  tr:last-child td { border-bottom: none; }
  .status-done { color: var(--green); font-weight: 600; }
  .status-in_progress { color: var(--accent); font-weight: 600; }
  .status-pending { color: var(--ink-faint); }
  .status-not_applicable { color: var(--ink-faint); }
  .tier-critical { color: var(--red); font-weight: 600; }
  .tier-high { color: var(--amber); font-weight: 600; }
  .tier-medium { color: var(--amber); }
  .tier-low { color: var(--green); }
  .footer { margin-top: 52px; padding-top: 16px; border-top: 2px solid var(--rule-strong); font-size: 10px; color: var(--ink-faint); display: flex; justify-content: space-between; gap: 20px; }
  .alert { background: #f8e8e5; border: 1px solid #edc9c2; border-left: 3px solid var(--red); border-radius: 4px; padding: 12px 16px; margin-bottom: 20px; font-size: 11.5px; color: var(--red); font-weight: 500; }
  .cat-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--rule); }
  .cat-row:last-child { border-bottom: none; }
  .progress { height: 4px; background: var(--rule); border-radius: 2px; margin-top: 5px; overflow: hidden; }
  .progress-fill { height: 100%; background: var(--accent); border-radius: 2px; }
  .num { font-family: 'IBM Plex Mono', monospace; font-variant-numeric: tabular-nums; }
  @page { size: A4; margin: 14mm 12mm; }
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: #fff; }
    .page { padding: 0; max-width: none; background: #fff; }
    .header { break-after: avoid; }
    .section-title { break-after: avoid; }
    .score-row, .cat-row, .alert { break-inside: avoid; }
    tr, .meta-item { break-inside: avoid; }
    thead { display: table-header-group; }
    tfoot { display: table-footer-group; }
    .footer { break-before: avoid; }
  }
</style>
</head>
<body>
<div class="page">
  <div class="header">
    <div class="logo-row">
      <svg width="22" height="22" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="7" fill="#1c4b8f"/><path d="M16 3L5 7.5V15.5C5 21.8 9.8 27.6 16 29C22.2 27.6 27 21.8 27 15.5V7.5L16 3Z" fill="#163c73" stroke="#dce7f5" stroke-width="1.4"/><path d="M11.5 9.5H20.5L16.6 14.4H15.4L11.5 9.5Z" fill="#dce7f5"/><path d="M11.5 22.5H20.5L16.6 17.6H15.4L11.5 22.5Z" fill="#aec9ec" fill-opacity="0.85"/><rect x="11" y="8.5" width="10" height="1.2" rx="0.6" fill="#dce7f5"/><rect x="11" y="22.3" width="10" height="1.2" rx="0.6" fill="#dce7f5"/><circle cx="16" cy="16" r="1.1" fill="#ffffff"/></svg>
      <div class="logo">Trackr · DPDP Compliance Report</div>
    </div>
    <h1>${orgName}</h1>
    <div class="subtitle">Digital Personal Data Protection Act 2023 &amp; Rules 2025 - Compliance Audit Report</div>
    <div class="meta">
      <div class="meta-item"><strong>${dateStr}</strong>Report date</div>
      <div class="meta-item"><strong>${isSdf ? 'Significant Data Fiduciary' : 'Data Fiduciary'}</strong>Classification</div>
      <div class="meta-item"><strong>${score}%</strong>Compliance score</div>
      <div class="meta-item"><strong>${complianceStats.done} / ${complianceStats.total}</strong>Obligations completed</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Executive summary</div>
    <div class="score-row">
      <div class="score-card">
        <div class="score-label">Overall compliance score</div>
        <div class="score-value score-main num" style="color: ${score >= 80 ? 'var(--green)' : score >= 50 ? 'var(--amber)' : 'var(--red)'}">${score}%</div>
      </div>
      <div class="score-card">
        <div class="score-label">Completed</div>
        <div class="score-value num" style="color:var(--green)">${complianceStats.done}</div>
      </div>
      <div class="score-card">
        <div class="score-label">In progress</div>
        <div class="score-value num" style="color:var(--accent)">${complianceStats.in_progress}</div>
      </div>
      <div class="score-card">
        <div class="score-label">Not started</div>
        <div class="score-value num" style="color:var(--red)">${complianceStats.pending}</div>
      </div>
    </div>
    ${complianceStats.critical_pending > 0 ? `
    <div class="alert">
      ${complianceStats.critical_pending} critical obligation${complianceStats.critical_pending > 1 ? 's' : ''} with up to ₹250 crore penalty exposure remain${complianceStats.critical_pending === 1 ? 's' : ''} unaddressed.
    </div>` : ''}
  </div>

  <div class="section">
    <div class="section-title">Compliance by category</div>
    <div>
      ${Object.entries(relevantObligations.reduce<Record<string, { total: number; done: number }>>((acc, o) => {
        if (!acc[o.category]) acc[o.category] = { total: 0, done: 0 }
        acc[o.category].total++
        if (statuses[o.id] === 'done' || statuses[o.id] === 'not_applicable') acc[o.category].done++
        return acc
      }, {})).map(([cat, { total, done }]) => {
        const pct = Math.round((done / total) * 100)
        return `
        <div class="cat-row">
          <div style="flex:1">
            <div style="font-size:11px;color:var(--ink);font-weight:500">${CATEGORY_LABELS[cat] ?? cat}</div>
            <div class="progress"><div class="progress-fill" style="width:${pct}%;background:${pct===100?'var(--green)':'var(--accent)'}"></div></div>
          </div>
          <div class="num" style="margin-left:16px;font-size:11px;color:var(--ink-soft);white-space:nowrap">${done}/${total} (${pct}%)</div>
        </div>`
      }).join('')}
    </div>
  </div>

  <div class="section">
    <div class="section-title">Full obligations register</div>
    <table>
      <thead><tr><th>Obligation</th><th>Section</th><th>Risk</th><th>Phase</th><th>Status</th><th>Assignee</th></tr></thead>
      <tbody>
        ${relevantObligations.map(o => {
          const status = statuses[o.id] ?? 'pending'
          const statusLabel = { done: 'Done', in_progress: 'In progress', pending: 'Pending', not_applicable: 'N/A' }[status]
          return `<tr>
            <td style="max-width:240px">${o.title}${notes[o.id] ? `<div style="color:var(--ink-faint);font-size:10px;margin-top:2px">${notes[o.id]}</div>` : ''}</td>
            <td style="white-space:nowrap;color:var(--ink-soft)">${o.section_reference}</td>
            <td class="tier-${o.penalty_tier}">${o.penalty_tier.charAt(0).toUpperCase() + o.penalty_tier.slice(1)}</td>
            <td style="color:var(--ink-soft)">${o.phase === 2 ? 'Phase 2 · 13 Nov 2026' : o.phase === 3 ? 'Phase 3 · 13 May 2027' : 'Phase 4 · SDF notification'}</td>
            <td class="status-${status}">${statusLabel}</td>
            <td style="color:var(--ink-soft)">${assignees[o.id] ?? ''}</td>
          </tr>`
        }).join('')}
      </tbody>
    </table>
  </div>

  ${rights.length > 0 ? `
  <div class="section">
    <div class="section-title">Data Principal rights requests</div>
    <table>
      <thead><tr><th>Principal</th><th>Type</th><th>Received</th><th>Responded</th><th>Status</th></tr></thead>
      <tbody>
        ${rights.map(r => `<tr>
          <td>${r.principal_name}${r.principal_email ? `<div style="color:var(--ink-faint);font-size:10px">${r.principal_email}</div>` : ''}</td>
          <td>${r.type}</td>
          <td>${r.date_received}</td>
          <td style="color:${r.date_responded ? 'var(--ink)' : 'var(--red)'}">${r.date_responded ?? 'Open'}</td>
          <td>${r.status}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>` : ''}

  ${breaches.length > 0 ? `
  <div class="section">
    <div class="section-title">Personal data breach log</div>
    <table>
      <thead><tr><th>Incident</th><th>Discovered</th><th>Board notified</th><th>Status</th></tr></thead>
      <tbody>
        ${breaches.map(b => `<tr>
          <td>${b.title}${b.description ? `<div style="color:var(--ink-faint);font-size:10px">${b.description}</div>` : ''}</td>
          <td>${b.date_discovered}</td>
          <td style="color:${!b.date_notified_board_detailed ? 'var(--red)' : 'var(--green)'}">${b.date_notified_board_detailed ?? 'Not yet notified'}</td>
          <td>${b.status}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>` : ''}

  <div class="footer">
    <span>Generated by Trackr, the DPDP compliance tracker · ${dateStr}</span>
    <span>This report is for internal compliance purposes only and does not constitute legal advice.</span>
  </div>
</div>
</body>
</html>`

  return { html, filename: `DPDP-Audit-${orgName.replace(/\s+/g, '-')}-${now.toISOString().split('T')[0]}` }
}

// Renders the report in an offscreen iframe and opens the browser's print
// dialog on it, where "Save as PDF" produces a crisp, text-selectable PDF.
// (Rasterising to PDF in-page would blur the type on a legal document.)
function printReportAsPdf(data: ReturnType<typeof useStore>, labels: Record<string, string>) {
  const { html, filename } = buildReportHtml(data, labels)
  const prev = document.getElementById('trackr-print-frame')
  if (prev) prev.remove()

  const frame = document.createElement('iframe')
  frame.id = 'trackr-print-frame'
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
  document.body.appendChild(frame)

  const doc = frame.contentDocument
  if (!doc) return
  doc.open()
  // The document title becomes the default PDF filename in most browsers.
  doc.write(html.replace(/<title>[^<]*<\/title>/, `<title>${filename}</title>`))
  doc.close()

  const fire = () => {
    try {
      frame.contentWindow?.focus()
      frame.contentWindow?.print()
    } finally {
      // Leave the frame long enough for the dialog to read from it.
      setTimeout(() => frame.remove(), 60000)
    }
  }
  // Wait for webfonts so the PDF matches the on-screen report.
  const fonts = (frame.contentDocument as Document & { fonts?: FontFaceSet }).fonts
  if (fonts?.ready) fonts.ready.then(() => setTimeout(fire, 120)).catch(() => setTimeout(fire, 600))
  else setTimeout(fire, 600)
}

function downloadReportHtml(data: ReturnType<typeof useStore>, labels: Record<string, string>) {
  const { html, filename } = buildReportHtml(data, labels)
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.html`
  a.click()
  URL.revokeObjectURL(url)
}

// Rule 14(3) is the only prescribed response period in the Rules: a grievance must
// be responded to within a reasonable period not exceeding ninety days. Sections 11,
// 12 and 14 requests have no prescribed deadline, so they are reported as open
// rather than overdue.
function daysOpen(from: string): number {
  const ms = parseMoment(from)
  if (ms === null) return 0
  return Math.floor((new Date().getTime() - ms) / 86400000)
}

export default function AuditPage() {
  const store = useStore()
  const { orgName, isSdf, score, complianceStats, relevantObligations, statuses, rights, breaches } = store

  const criticalPending = relevantObligations.filter(o => o.penalty_tier === 'critical' && (!statuses[o.id] || statuses[o.id] === 'pending'))
  const overdueRights = rights.filter(
    r =>
      r.type === 'grievance' &&
      r.status !== 'responded' &&
      r.status !== 'closed' &&
      daysOpen(r.date_received) > GRIEVANCE_RESPONSE_DAYS
  )
  const unreportedBreaches = breaches.filter(b => b.status === 'discovered')

  return (
    <div className="page">
      <h1 className="page-title">Audit export</h1>
      <p className="page-sub">Generate a board-ready compliance report for {orgName}</p>

      {/* Summary preview */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 12, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Compliance score</div>
          <div className="stat-value" style={{ color: score >= 80 ? 'var(--green)' : score >= 50 ? 'var(--amber)' : 'var(--red)', fontSize: 36 }}>{score}%</div>
          <div className="progress-bar" style={{ marginTop: 10 }}>
            <div className="progress-fill" style={{ width: `${score}%`, background: score >= 80 ? 'var(--green)' : 'var(--amber)' }} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Done</div>
          <div className="stat-value" style={{ color: 'var(--green)' }}>{complianceStats.done}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">In progress</div>
          <div className="stat-value" style={{ color: 'var(--blue)' }}>{complianceStats.in_progress}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat-value" style={{ color: 'var(--red)' }}>{complianceStats.pending}</div>
        </div>
      </div>

      {/* Issues to flag */}
      {(criticalPending.length > 0 || overdueRights.length > 0 || unreportedBreaches.length > 0) && (
        <div className="card" style={{ padding: 20, marginBottom: 24, borderColor: 'var(--red-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <AlertTriangle size={14} color="var(--red)" />
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--red-bright)' }}>Items that will be flagged in the report</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {criticalPending.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
                <Circle size={5} color="var(--red)" fill="var(--red)" />
                {criticalPending.length} critical obligation{criticalPending.length > 1 ? 's' : ''} with up to ₹250 crore exposure pending
              </div>
            )}
            {overdueRights.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
                <Circle size={5} color="var(--red)" fill="var(--red)" />
                {overdueRights.length} grievance{overdueRights.length > 1 ? 's' : ''} open beyond the 90-day maximum in Rule 14(3)
              </div>
            )}
            {unreportedBreaches.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
                <Circle size={5} color="var(--red)" fill="var(--red)" />
                {unreportedBreaches.length} breach{unreportedBreaches.length > 1 ? 'es' : ''} not yet notified to the Board
              </div>
            )}
          </div>
        </div>
      )}

      {/* What's included */}
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>Report includes</div>
        {[
          { icon: CheckCircle2, label: 'Executive summary with compliance score', active: true },
          { icon: CheckCircle2, label: `Full obligations register (${relevantObligations.length} obligations)`, active: true },
          { icon: CheckCircle2, label: 'Compliance breakdown by category', active: true },
          { icon: CheckCircle2, label: `Rights requests log (${rights.length} entries)`, active: rights.length > 0 },
          { icon: CheckCircle2, label: `Breach incident log (${breaches.length} entries)`, active: breaches.length > 0 },
          { icon: CheckCircle2, label: `SDF classification: ${isSdf ? 'Significant Data Fiduciary' : 'Standard Data Fiduciary'}`, active: true },
        ].map(({ icon: Icon, label, active }, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < 5 ? '1px solid var(--border)' : 'none' }}>
            <Icon size={13} color={active ? 'var(--green)' : 'var(--text-muted)'} />
            <span style={{ fontSize: 12, color: active ? 'var(--text-secondary)' : 'var(--text-muted)' }}>{label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          className="btn-primary"
          onClick={() => printReportAsPdf(store, CATEGORY_LABELS)}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', fontSize: 14 }}
        >
          <FileDown size={15} />
          Download PDF
        </button>
        <button
          className="btn-ghost"
          onClick={() => downloadReportHtml(store, CATEGORY_LABELS)}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', fontSize: 13 }}
        >
          <Download size={14} />
          Download HTML
        </button>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          The PDF opens your print dialog. Choose &ldquo;Save as PDF&rdquo; as the destination.
        </span>
      </div>
    </div>
  )
}
