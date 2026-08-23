'use client'

// Daily compliance-score snapshots per client, stored in localStorage.
// One entry per calendar day; the latest write for a day wins.

import { clientStorageKey } from './clients'

export interface ScorePoint {
  date: string // YYYY-MM-DD
  score: number
}

const KEY = 'score_history'
const MAX_POINTS = 400

export function loadScoreHistory(clientId: string): ScorePoint[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(clientStorageKey(clientId, KEY))
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function recordScore(clientId: string, score: number): ScorePoint[] {
  if (typeof window === 'undefined') return []
  const today = new Date().toISOString().slice(0, 10)
  const history = loadScoreHistory(clientId)
  const last = history[history.length - 1]
  let next: ScorePoint[]
  if (last && last.date === today) {
    if (last.score === score) return history
    next = [...history.slice(0, -1), { date: today, score }]
  } else {
    next = [...history, { date: today, score }]
  }
  if (next.length > MAX_POINTS) next = next.slice(next.length - MAX_POINTS)
  localStorage.setItem(clientStorageKey(clientId, KEY), JSON.stringify(next))
  return next
}

// Synthetic 90-day history for the seeded demo client: a believable ramp
// from ~20% to the current score with plateaus and small corrections.
export function synthesizeDemoHistory(clientId: string, currentScore: number) {
  if (typeof window === 'undefined') return
  const k = clientStorageKey(clientId, KEY)
  if (localStorage.getItem(k)) return
  const points: ScorePoint[] = []
  const days = 90
  let score = 17
  for (let i = days; i >= 1; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    // Step upward at irregular intervals; occasionally flat for a week
    if (i % 7 === 3 && score < currentScore - 4) score += 3
    else if (i % 11 === 5 && score < currentScore - 6) score += 4
    else if (i % 17 === 2 && score > 20) score -= 1 // an obligation reopened
    if (score > currentScore) score = currentScore
    points.push({ date: d.toISOString().slice(0, 10), score })
  }
  points.push({ date: new Date().toISOString().slice(0, 10), score: currentScore })
  localStorage.setItem(k, JSON.stringify(points))
}
