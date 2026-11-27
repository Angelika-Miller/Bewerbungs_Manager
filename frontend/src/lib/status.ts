import type { Job, Status } from '../api/types'

export const STATUSES: Status[] = [
  'open',
  'applied',
  'interview',
  'no_response',
  'rejected',
  'closed',
]

export const STATUS_LABELS: Record<Status, string> = {
  open: 'Offen',
  applied: 'Beworben',
  interview: 'Vorstellungsgespräch',
  no_response: 'Keine Antwort',
  rejected: 'Abgelehnt',
  closed: 'Stelle geschlossen',
}

export const STATUS_ICONS: Record<Status, string> = {
  open: '○',
  applied: '✓',
  interview: '★',
  no_response: '…',
  rejected: '✕',
  closed: '⊘',
}

const LIST_ORDER: Status[] = [
  'open',
  'applied',
  'interview',
  'closed',
  'no_response',
  'rejected',
]

export function sortByStatus(jobs: Job[]): Job[] {
  return [...jobs].sort(
    (a, b) => LIST_ORDER.indexOf(a.status) - LIST_ORDER.indexOf(b.status),
  )
}
