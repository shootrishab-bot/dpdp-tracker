'use client'

// Per-client activity log: who changed what, when. Stored under the client's
// namespaced 'activity' key, newest first, capped.

import { clientStorageKey } from './clients'

export interface ActivityEntry {
  id: string
  at: string // ISO timestamp
  obligation_id: string
  kind: 'status' | 'note' | 'assignee'
  from: string
  to: string
}

const KEY = 'activity'
const MAX_ENTRIES = 500

export function loadActivity(clientId: string): ActivityEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(clientStorageKey(clientId, KEY))
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function recordActivity(
  clientId: string,
  entry: Omit<ActivityEntry, 'id' | 'at'>,
): ActivityEntry[] {
  if (typeof window === 'undefined') return []
  const full: ActivityEntry = {
    ...entry,
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
  }
  let next = [full, ...loadActivity(clientId)]
  if (next.length > MAX_ENTRIES) next = next.slice(0, MAX_ENTRIES)
  localStorage.setItem(clientStorageKey(clientId, KEY), JSON.stringify(next))
  return next
}

export const STATUS_LABELS: Record<string, string> = {
  pending: 'Not started',
  in_progress: 'In progress',
  done: 'Done',
  not_applicable: 'N/A',
}
