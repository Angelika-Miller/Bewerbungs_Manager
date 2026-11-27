import type { JobFilterValues } from '../lib/filter'
import { STATUS_LABELS, STATUSES } from '../lib/status'
import type { Status } from '../api/types'

interface JobFilterProps {
  value: JobFilterValues
  onChange: (value: JobFilterValues) => void
}

function JobFilter({ value, onChange }: JobFilterProps) {
  return (
    <div className="filter-bar">
      <label>
        Suche
        <input
          type="search"
          value={value.search}
          onChange={(event) =>
            onChange({ ...value, search: event.target.value })
          }
        />
      </label>
      <label>
        Status
        <select
          value={value.status}
          onChange={(event) =>
            onChange({ ...value, status: event.target.value as Status | 'all' })
          }
        >
          <option value="all">Alle</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

export default JobFilter
