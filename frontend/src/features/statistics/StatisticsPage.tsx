import { getJobs } from '../../api/client'
import { useAsyncData } from '../../hooks/useAsyncData'
import StatusChart from './StatusChart'
import type { StatusCount } from './StatusChart'
import { percent } from '../../lib/format'
import { STATUS_ICONS, STATUS_LABELS, STATUSES } from '../../lib/status'
import type { Job } from '../../api/types'
import type { Theme } from '../../lib/theme'
import './statistics.css'

interface StatisticsPageProps {
  theme: Theme
}

function countByStatus(jobs: Job[]): StatusCount[] {
  return STATUSES.map((status) => ({
    status,
    label: STATUS_LABELS[status],
    count: jobs.filter((job) => job.status === status).length,
  }))
}

function StatisticsPage({ theme }: StatisticsPageProps) {
  const { data: jobs, error } = useAsyncData(
    getJobs,
    'Backend nicht erreichbar',
  )

  if (error) {
    return <p role="alert">{error}</p>
  }

  if (jobs === null) {
    return <p>Wird geladen</p>
  }

  const total = jobs.length
  const counts = countByStatus(jobs)
  const interviews =
    counts.find((entry) => entry.status === 'interview')?.count ?? 0

  return (
    <>
      <h1>Statistik</h1>

      <div className="stat-tiles">
        <div className="stat-tile">
          <span className="stat-value">{total}</span>
          <span className="stat-label">Bewerbungen gesamt</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">{percent(interviews, total)} %</span>
          <span className="stat-label">mit Vorstellungsgespräch</span>
        </div>
      </div>

      <StatusChart counts={counts} total={total} theme={theme} />

      <table>
        <caption>Werte als Tabelle</caption>
        <thead>
          <tr>
            <th>Status</th>
            <th>Anzahl</th>
            <th>Anteil</th>
          </tr>
        </thead>
        <tbody>
          {counts.map((entry) => (
            <tr key={entry.status}>
              <td>
                <span aria-hidden="true">{STATUS_ICONS[entry.status]} </span>
                {entry.label}
              </td>
              <td>{entry.count}</td>
              <td>{percent(entry.count, total)} %</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default StatisticsPage
