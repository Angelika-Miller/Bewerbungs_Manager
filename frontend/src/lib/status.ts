import type { Status } from '../api/types'

export const STATUSES: Status[] = ['open', 'applied', 'interview', 'rejected']

export const STATUS_LABELS: Record<Status, string> = {
  open: 'Offen',
  applied: 'Beworben',
  interview: 'Vorstellungsgespräch',
  rejected: 'Abgelehnt',
}

export const STATUS_ICONS: Record<Status, string> = {
  open: '○',
  applied: '✓',
  interview: '★',
  rejected: '✕',
}
