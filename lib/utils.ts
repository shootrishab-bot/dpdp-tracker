export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

// Breach timestamps are captured to the minute as 'YYYY-MM-DDTHH:mm' so the
// Rule 7(2)(b) seventy-two hour window can be measured accurately. Entries saved
// before that hold a plain 'YYYY-MM-DD'. Parse either, in local time, and return
// null rather than NaN for anything unusable.
export function parseMoment(value: string | null | undefined): number | null {
  if (!value) return null
  const normalised = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00` : value
  const ms = new Date(normalised).getTime()
  return Number.isNaN(ms) ? null : ms
}

// Rule 14(3) fixes a maximum response period for grievances. Sections 11, 12 and
// 14 requests have no prescribed deadline, so nothing else gets one here.
export const GRIEVANCE_RESPONSE_DAYS = 90
