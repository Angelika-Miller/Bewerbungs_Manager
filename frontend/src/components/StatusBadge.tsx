import { STATUS_ICONS, STATUS_LABELS } from '../lib/status'
import type { Status } from '../api/types'
import './StatusBadge.css'

interface StatusBadgeProps {
  status: Status
}

function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-${status}`}>
      <span aria-hidden="true">{STATUS_ICONS[status]}</span>
      {STATUS_LABELS[status]}
    </span>
  )
}

export default StatusBadge
