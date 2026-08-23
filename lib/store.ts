'use client'

import { useState, useEffect, useCallback } from 'react'
import type { ObligationStatus } from './supabase'
import { OBLIGATIONS } from './obligations-data'
import {
  loadClients, saveClients, loadActiveClientId, saveActiveClientId,
  createClient, deleteClientData, clientStorageKey,
  type Client,
} from './clients'
import { seedDemoData, isDemoClient, DEMO_SEEDED_KEY, DEMO_CLIENT_ID } from './demo-data'
import { loadScoreHistory, recordScore, synthesizeDemoHistory, type ScorePoint } from './score-history'
import { loadActivity, recordActivity, type ActivityEntry } from './activity'

export type StatusMap = Record<string, ObligationStatus>
export type NotesMap = Record<string, string>
export type AssigneeMap = Record<string, string>

export interface BreachEntry {
  id: string
  title: string
  description: string
  date_discovered: string
  date_notified_board_preliminary: string | null
  date_notified_board_detailed: string | null
  date_notified_principals: string | null
  principals_affected: number
  status: 'discovered' | 'preliminary_sent' | 'detailed_sent' | 'principals_notified' | 'closed'
  created_at: string
}

export type RightsRequestType = 'access' | 'correction' | 'erasure' | 'nomination' | 'grievance'
export type RightsRequestStatus = 'open' | 'in_progress' | 'responded' | 'closed'

export interface RightsRequest {
  id: string
  type: RightsRequestType
  principal_name: string
  principal_email: string
  description: string
  date_received: string
  date_responded: string | null
  status: RightsRequestStatus
  notes: string
  created_at: string
}

function load<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save<T>(key: string, value: T) {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

// Default single client for backwards compatibility
const DEFAULT_CLIENT: Client = {
  id: 'default',
  name: 'Your Organisation',
  is_sdf: false,
  industry: '',
  created_at: new Date().toISOString(),
}

export function useTrackerStore() {
  const [clients, setClients] = useState<Client[]>([])
  const [activeClientId, setActiveClientIdState] = useState<string>('default')
  const [statuses, setStatuses] = useState<StatusMap>({})
  const [notes, setNotes] = useState<NotesMap>({})
  const [assignees, setAssignees] = useState<AssigneeMap>({})
  const [breaches, setBreachesState] = useState<BreachEntry[]>([])
  const [rights, setRightsState] = useState<RightsRequest[]>([])
  const [activity, setActivity] = useState<ActivityEntry[]>([])
  const [hydrated, setHydrated] = useState(false)

  // Derive active client
  const activeClient = clients.find(c => c.id === activeClientId) ?? DEFAULT_CLIENT
  const orgName = activeClient.name
  const isSdf = activeClient.is_sdf

  // Load all data for a given client ID
  function loadClientData(clientId: string) {
    const k = (key: string) => clientStorageKey(clientId, key)
    setStatuses(load(k('statuses'), {}))
    setNotes(load(k('notes'), {}))
    setAssignees(load(k('assignees'), {}))
    setBreachesState(load(k('breaches'), []))
    setRightsState(load(k('rights'), []))
    setActivity(loadActivity(clientId))
  }

  useEffect(() => {
    // Load clients list - if empty, initialise
    let existingClients = loadClients()
    if (existingClients.length === 0) {
      const hasLegacyData = localStorage.getItem('dpdp_statuses') !== null
      const alreadySeededOnce = localStorage.getItem(DEMO_SEEDED_KEY) !== null

      if (hasLegacyData) {
        // Migrate legacy single-client data
        const legacyName = load('dpdp_org_name', 'Your Organisation')
        const legacySdf = load('dpdp_is_sdf', false)
        const defaultClient: Client = {
          ...DEFAULT_CLIENT,
          name: legacyName,
          is_sdf: legacySdf,
        }
        existingClients = [defaultClient]
        saveClients(existingClients)

        const legacyKeys = ['statuses', 'notes', 'assignees', 'breaches', 'rights']
        legacyKeys.forEach(key => {
          const legacyVal = localStorage.getItem(`dpdp_${key}`)
          if (legacyVal) {
            localStorage.setItem(clientStorageKey('default', key), legacyVal)
          }
        })
      } else if (!alreadySeededOnce) {
        // First-ever visit: seed the demo organisation so the app opens
        // mid-journey instead of as an alarming blank slate.
        seedDemoData()
        existingClients = loadClients()
      } else {
        // Visitor deliberately started fresh before; give a blank org.
        existingClients = [DEFAULT_CLIENT]
        saveClients(existingClients)
      }
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage hydration; must run after mount to avoid an SSR mismatch
    setClients(existingClients)

    const savedActiveId = loadActiveClientId()
    const resolvedId = existingClients.find(c => c.id === savedActiveId)
      ? savedActiveId!
      : existingClients[0].id

    setActiveClientIdState(resolvedId)
    loadClientData(resolvedId)
    setHydrated(true)
  }, [])

  // Switch active client
  const switchClient = useCallback((clientId: string) => {
    setActiveClientIdState(clientId)
    saveActiveClientId(clientId)
    loadClientData(clientId)
  }, [])

  // Add new client
  const addClient = useCallback((name: string) => {
    const newClient = createClient(name)
    setClients(prev => {
      const next = [...prev, newClient]
      saveClients(next)
      return next
    })
    // Switch to new client
    setActiveClientIdState(newClient.id)
    saveActiveClientId(newClient.id)
    setStatuses({})
    setNotes({})
    setAssignees({})
    setBreachesState([])
    setRightsState([])
    setActivity([])
    return newClient
  }, [])

  // Update client name or SDF status
  const updateClient = useCallback((clientId: string, updates: Partial<Pick<Client, 'name' | 'is_sdf' | 'industry'>>) => {
    setClients(prev => {
      const next = prev.map(c => c.id === clientId ? { ...c, ...updates } : c)
      saveClients(next)
      return next
    })
  }, [])

  // Delete a client and all their data
  const deleteClient = useCallback((clientId: string) => {
    deleteClientData(clientId)
    setClients(prev => {
      const next = prev.filter(c => c.id !== clientId)
      saveClients(next)
      // If we deleted the active client, switch to first remaining
      if (clientId === activeClientId && next.length > 0) {
        setActiveClientIdState(next[0].id)
        saveActiveClientId(next[0].id)
        loadClientData(next[0].id)
      }
      return next
    })
  }, [activeClientId])

  // Per-client data setters
  const setStatus = useCallback((id: string, status: ObligationStatus) => {
    const from = statuses[id] ?? 'pending'
    if (from !== status) {
      setActivity(recordActivity(activeClientId, { obligation_id: id, kind: 'status', from, to: status }))
    }
    setStatuses(prev => {
      const next = { ...prev, [id]: status }
      save(clientStorageKey(activeClientId, 'statuses'), next)
      return next
    })
  }, [activeClientId, statuses])

  const setNote = useCallback((id: string, note: string) => {
    setNotes(prev => {
      const next = { ...prev, [id]: note }
      save(clientStorageKey(activeClientId, 'notes'), next)
      return next
    })
  }, [activeClientId])

  const setAssignee = useCallback((id: string, assignee: string) => {
    const from = assignees[id] ?? ''
    if (from !== assignee) {
      setActivity(recordActivity(activeClientId, { obligation_id: id, kind: 'assignee', from, to: assignee }))
    }
    setAssignees(prev => {
      const next = { ...prev, [id]: assignee }
      save(clientStorageKey(activeClientId, 'assignees'), next)
      return next
    })
  }, [activeClientId, assignees])

  const setOrgName = useCallback((name: string) => {
    updateClient(activeClientId, { name })
  }, [activeClientId, updateClient])

  const setIsSdf = useCallback((val: boolean) => {
    updateClient(activeClientId, { is_sdf: val })
  }, [activeClientId, updateClient])

  const addBreach = useCallback((breach: Omit<BreachEntry, 'id' | 'created_at'>) => {
    setBreachesState(prev => {
      const entry: BreachEntry = { ...breach, id: crypto.randomUUID(), created_at: new Date().toISOString() }
      const next = [entry, ...prev]
      save(clientStorageKey(activeClientId, 'breaches'), next)
      return next
    })
  }, [activeClientId])

  const updateBreach = useCallback((id: string, updates: Partial<BreachEntry>) => {
    setBreachesState(prev => {
      const next = prev.map(b => b.id === id ? { ...b, ...updates } : b)
      save(clientStorageKey(activeClientId, 'breaches'), next)
      return next
    })
  }, [activeClientId])

  const deleteBreach = useCallback((id: string) => {
    setBreachesState(prev => {
      const next = prev.filter(b => b.id !== id)
      save(clientStorageKey(activeClientId, 'breaches'), next)
      return next
    })
  }, [activeClientId])

  const addRightsRequest = useCallback((req: Omit<RightsRequest, 'id' | 'created_at'>) => {
    setRightsState(prev => {
      const entry: RightsRequest = { ...req, id: crypto.randomUUID(), created_at: new Date().toISOString() }
      const next = [entry, ...prev]
      save(clientStorageKey(activeClientId, 'rights'), next)
      return next
    })
  }, [activeClientId])

  const updateRightsRequest = useCallback((id: string, updates: Partial<RightsRequest>) => {
    setRightsState(prev => {
      const next = prev.map(r => r.id === id ? { ...r, ...updates } : r)
      save(clientStorageKey(activeClientId, 'rights'), next)
      return next
    })
  }, [activeClientId])

  const deleteRightsRequest = useCallback((id: string) => {
    setRightsState(prev => {
      const next = prev.filter(r => r.id !== id)
      save(clientStorageKey(activeClientId, 'rights'), next)
      return next
    })
  }, [activeClientId])

  // Remove the seeded demo organisation and start with a blank one.
  const startFresh = useCallback(() => {
    clients.forEach(c => deleteClientData(c.id))
    const fresh: Client = { ...DEFAULT_CLIENT, created_at: new Date().toISOString() }
    saveClients([fresh])
    saveActiveClientId(fresh.id)
    setClients([fresh])
    setActiveClientIdState(fresh.id)
    setStatuses({})
    setNotes({})
    setAssignees({})
    setBreachesState([])
    setRightsState([])
    setActivity([])
  }, [clients])

  // Serialise every client and their namespaced data for backup.
  const exportData = useCallback((): string => {
    const data: Record<string, unknown> = { version: 2, exported_at: new Date().toISOString(), clients }
    const perClient: Record<string, Record<string, unknown>> = {}
    clients.forEach(c => {
      const k = (key: string) => clientStorageKey(c.id, key)
      perClient[c.id] = {
        statuses: load(k('statuses'), {}),
        notes: load(k('notes'), {}),
        assignees: load(k('assignees'), {}),
        breaches: load(k('breaches'), []),
        rights: load(k('rights'), []),
      }
    })
    data.data = perClient
    return JSON.stringify(data, null, 2)
  }, [clients])

  // Restore from a backup produced by exportData. Replaces all current data.
  const importData = useCallback((json: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(json)
      if (!parsed || !Array.isArray(parsed.clients) || typeof parsed.data !== 'object') {
        return { ok: false, error: 'Not a valid Trackr backup file.' }
      }
      const importedClients = parsed.clients as Client[]
      if (importedClients.length === 0) {
        return { ok: false, error: 'Backup contains no organisations.' }
      }
      // Clear existing client data, then write imported
      clients.forEach(c => deleteClientData(c.id))
      importedClients.forEach(c => {
        const cd = parsed.data[c.id] ?? {}
        const k = (key: string) => clientStorageKey(c.id, key)
        save(k('statuses'), cd.statuses ?? {})
        save(k('notes'), cd.notes ?? {})
        save(k('assignees'), cd.assignees ?? {})
        save(k('breaches'), cd.breaches ?? [])
        save(k('rights'), cd.rights ?? [])
      })
      saveClients(importedClients)
      const firstId = importedClients[0].id
      saveActiveClientId(firstId)
      setClients(importedClients)
      setActiveClientIdState(firstId)
      loadClientData(firstId)
      return { ok: true }
    } catch {
      return { ok: false, error: 'Could not parse the file as JSON.' }
    }
  }, [clients])

  const isDemo = isDemoClient(activeClientId)

  const relevantObligations = OBLIGATIONS.filter(o => isSdf || !o.applies_to_sdf_only)

  const complianceStats = {
    total: relevantObligations.length,
    done: relevantObligations.filter(o => statuses[o.id] === 'done').length,
    in_progress: relevantObligations.filter(o => statuses[o.id] === 'in_progress').length,
    pending: relevantObligations.filter(o => !statuses[o.id] || statuses[o.id] === 'pending').length,
    not_applicable: relevantObligations.filter(o => statuses[o.id] === 'not_applicable').length,
    critical_pending: relevantObligations.filter(
      o => o.penalty_tier === 'critical' && (!statuses[o.id] || statuses[o.id] === 'pending')
    ).length,
  }

  const score = complianceStats.total > 0
    ? Math.round(((complianceStats.done + complianceStats.not_applicable) / complianceStats.total) * 100)
    : 0

  // Record today's score snapshot whenever the score settles; demo client
  // gets a synthetic 90-day ramp on first load so the trend chart has a story.
  const [scoreHistory, setScoreHistory] = useState<ScorePoint[]>([])
  useEffect(() => {
    if (!hydrated) return
    if (activeClientId === DEMO_CLIENT_ID) synthesizeDemoHistory(activeClientId, score)
    const updated = recordScore(activeClientId, score)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage hydration; must run after mount to avoid an SSR mismatch
    setScoreHistory(updated.length ? updated : loadScoreHistory(activeClientId))
  }, [hydrated, activeClientId, score])

  return {
    // Client management
    clients, activeClientId, activeClient,
    switchClient, addClient, updateClient, deleteClient,
    // Demo / backup
    isDemo, startFresh, exportData, importData,
    // Per-client state
    statuses, notes, assignees, orgName, isSdf, breaches, rights, hydrated,
    setStatus, setNote, setAssignee, setOrgName, setIsSdf,
    addBreach, updateBreach, deleteBreach,
    addRightsRequest, updateRightsRequest, deleteRightsRequest,
    relevantObligations, complianceStats, score, scoreHistory, activity,
  }
}
