'use client'

// Seeded demo organisation shown to first-time visitors. A believable
// mid-journey compliance posture, not a blank 0%/all-critical slate.
// "Start fresh" (banner or Settings) clears it and creates a blank org.

import type { Client } from './clients'
import { clientStorageKey, saveClients, saveActiveClientId } from './clients'
import type { StatusMap, NotesMap, AssigneeMap, BreachEntry, RightsRequest } from './store'

export const DEMO_CLIENT_ID = 'demo-meridian'
export const DEMO_SEEDED_KEY = 'dpdp_demo_seeded'

const daysAgo = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}
const dateOnly = (n: number) => daysAgo(n).slice(0, 10)

export const DEMO_CLIENT: Client = {
  id: DEMO_CLIENT_ID,
  name: 'Meridian Health Labs',
  is_sdf: true,
  industry: 'Digital healthcare / diagnostics',
  created_at: daysAgo(212),
}

// 29 obligations total (25 standard + 4 SDF). Mixed but credible posture:
// notice/consent workstream mostly done, security done, children's data and
// breach-notification still in flight, SDF obligations early.
export const DEMO_STATUSES: StatusMap = {
  'notice-001': 'done',
  'notice-002': 'done',
  'notice-003': 'in_progress',
  'consent-001': 'done',
  'consent-002': 'done',
  'consent-003': 'in_progress',
  'consent-004': 'done',
  'child-001': 'in_progress',
  'child-002': 'pending',
  'df-001': 'done',
  'df-002': 'done',
  'df-003': 'done',
  'df-004': 'in_progress',
  'df-005': 'done',
  'df-006': 'in_progress',
  'df-007': 'done',
  'df-008': 'done',
  'rights-001': 'done',
  'rights-002': 'done',
  'rights-003': 'pending',
  'rights-004': 'done',
  'breach-001': 'in_progress',
  'breach-002': 'in_progress',
  'cbt-001': 'done',
  'sdf-001': 'done',
  'sdf-002': 'in_progress',
  'sdf-003': 'pending',
  'sdf-004': 'not_applicable',
  'cm-001': 'not_applicable',
}

export const DEMO_ASSIGNEES: AssigneeMap = {
  'notice-001': 'Kavya Raghunathan',
  'notice-002': 'Kavya Raghunathan',
  'notice-003': 'Kavya Raghunathan',
  'consent-001': 'Arjun Mehta',
  'consent-002': 'Arjun Mehta',
  'consent-003': 'Arjun Mehta',
  'child-001': 'Farhan Qureshi',
  'child-002': 'Farhan Qureshi',
  'df-005': 'Nithya Subramaniam',
  'df-006': 'Nithya Subramaniam',
  'breach-001': 'Nithya Subramaniam',
  'breach-002': 'Nithya Subramaniam',
  'sdf-001': 'Devika Nair',
  'sdf-002': 'Devika Nair',
}

export const DEMO_NOTES: NotesMap = {
  'notice-003': 'Hindi and Tamil translations delivered; Bengali and Marathi pending with the vendor, ETA next sprint.',
  'consent-003': 'Processor addendum executed with 9 of 11 vendors. Chasing the remaining two (analytics + CRM).',
  'child-001': 'Digital Locker token flow in staging. Legal reviewing whether existing KYC records satisfy Rule 10.',
  'df-006': 'Retention matrix approved. Automated erasure job built for the patient portal; lab archive migration pending.',
  'breach-002': 'Incident-response runbook drafted. 72-hour Board notification template awaiting sign-off from external counsel.',
  'sdf-002': 'Engaged Deshpande & Rao LLP as independent auditor. First DPIA scoped for Q4.',
  'sdf-004': 'No data-localisation notification issued by MeitY yet. Marked N/A until categories are notified.',
  'cm-001': 'We are not a Consent Manager and do not intend to register as one.',
}

export const DEMO_BREACHES: BreachEntry[] = [
  {
    id: 'demo-breach-1',
    title: 'Misdirected lab-report emails (vendor mail-merge fault)',
    description:
      '142 diagnostic reports sent to incorrect recipient addresses by the transactional-email vendor after a mail-merge offset bug. Reports contained names, ages and test panels. Vendor patched same day; affected principals notified; preliminary and detailed Board notifications filed within the window.',
    date_discovered: dateOnly(47),
    date_notified_board_preliminary: dateOnly(47),
    date_notified_board_detailed: dateOnly(45),
    date_notified_principals: dateOnly(46),
    principals_affected: 142,
    status: 'closed',
    created_at: daysAgo(47),
  },
  {
    id: 'demo-breach-2',
    title: 'Stolen laptop, field phlebotomy team',
    description:
      'Encrypted laptop stolen from a field collection van in Pune. Device held a cached worklist of 38 booking records (names, phone numbers, sample IDs). Full-disk encryption verified; remote wipe issued. Preliminary Board notification sent; detailed 72-hour report in preparation.',
    date_discovered: dateOnly(1),
    date_notified_board_preliminary: dateOnly(1),
    date_notified_board_detailed: null,
    date_notified_principals: null,
    principals_affected: 38,
    status: 'preliminary_sent',
    created_at: daysAgo(1),
  },
]

export const DEMO_RIGHTS: RightsRequest[] = [
  {
    id: 'demo-rights-1',
    type: 'access',
    principal_name: 'Sunita Deshmukh',
    principal_email: 'sunita.deshmukh@gmail.com',
    description: 'Requested a summary of all diagnostic records processed since 2024 and the list of entities they were shared with.',
    date_received: dateOnly(19),
    date_responded: dateOnly(12),
    status: 'responded',
    notes: 'Full data summary and sharing register sent by email.',
    created_at: daysAgo(19),
  },
  {
    id: 'demo-rights-2',
    type: 'erasure',
    principal_name: 'Rohit Bansal',
    principal_email: 'rohit.b91@outlook.com',
    description: 'Wants historical test records erased after switching providers.',
    date_received: dateOnly(6),
    date_responded: null,
    status: 'in_progress',
    notes: 'Checking statutory retention requirements for pathology records before actioning.',
    created_at: daysAgo(6),
  },
  {
    id: 'demo-rights-3',
    type: 'correction',
    principal_name: 'Meera Krishnamurthy',
    principal_email: 'meera.k@yahoo.co.in',
    description: 'Date of birth recorded incorrectly on her patient profile, affecting reference ranges on reports.',
    date_received: dateOnly(3),
    date_responded: null,
    status: 'open',
    notes: '',
    created_at: daysAgo(3),
  },
]

// Writes the demo organisation into localStorage. Only call when no clients exist.
export function seedDemoData() {
  if (typeof window === 'undefined') return
  const k = (key: string) => clientStorageKey(DEMO_CLIENT_ID, key)
  localStorage.setItem(k('statuses'), JSON.stringify(DEMO_STATUSES))
  localStorage.setItem(k('notes'), JSON.stringify(DEMO_NOTES))
  localStorage.setItem(k('assignees'), JSON.stringify(DEMO_ASSIGNEES))
  localStorage.setItem(k('breaches'), JSON.stringify(DEMO_BREACHES))
  localStorage.setItem(k('rights'), JSON.stringify(DEMO_RIGHTS))
  saveClients([DEMO_CLIENT])
  saveActiveClientId(DEMO_CLIENT_ID)
  localStorage.setItem(DEMO_SEEDED_KEY, '1')
}

export function isDemoClient(clientId: string): boolean {
  return clientId === DEMO_CLIENT_ID
}
