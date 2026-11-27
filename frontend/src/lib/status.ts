import type { Status } from '../api/types'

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
