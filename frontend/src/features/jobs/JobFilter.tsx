import type { JobFilterValues } from './filter'
import StatusOptions from '../../components/StatusOptions'
import type { Status } from '../../api/types'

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
          <StatusOptions />
        </select>
      </label>
    </div>
  )
}

export default JobFilter
