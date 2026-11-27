import { STATUS_LABELS, STATUSES } from '../lib/status'

function StatusOptions() {
  return STATUSES.map((status) => (
    <option key={status} value={status}>
      {STATUS_LABELS[status]}
    </option>
  ))
}

export default StatusOptions
