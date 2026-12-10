import StatusBadge from '../../components/StatusBadge'
import type { Job } from '../../api/types'

interface JobTableProps {
  jobs: Job[]
  onSelect: (id: number) => void
}

function JobTable({ jobs, onSelect }: JobTableProps) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Firma</th>
            <th>Jobrichtung</th>
            <th className="optional-column">Standort</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => onSelect(job.id)}
                >
                  {job.company}
                </button>
              </td>
              <td>{job.job_field}</td>
              <td className="optional-column">{job.location}</td>
              <td>
                <StatusBadge status={job.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default JobTable
