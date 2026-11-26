import { useState } from 'react'
import { updateStatus } from './api'
import { STATUS_LABELS, STATUSES } from './status'
import StatusBadge from './StatusBadge'
import type { Job, Status } from './types'

const EMPTY = 'Keine Angabe'

interface JobDetailProps {
  job: Job
  onBack: () => void
  onUpdated: (job: Job) => void
}

function JobDetail({ job, onBack, onUpdated }: JobDetailProps) {
  const [error, setError] = useState<string | null>(null)

  async function handleStatusChange(status: Status) {
    try {
      const updated = await updateStatus(job.id, status)
      onUpdated(updated)
      setError(null)
    } catch {
      setError('Status konnte nicht geändert werden')
    }
  }
  return (
    <section>
      <button type="button" onClick={onBack}>
        Zurück zur Liste
      </button>
      <h2>{job.company}</h2>
      <StatusBadge status={job.status} />

      <label>
        Status ändern
        <select
          value={job.status}
          onChange={(event) => handleStatusChange(event.target.value as Status)}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>
      {error && <p>{error}</p>}

      <dl>
        <dt>Ansprechpartner</dt>
        <dd>{job.contact_person ?? EMPTY}</dd>
        <dt>Webseite</dt>
        <dd>
          {job.website ? (
            <a href={job.website} target="_blank" rel="noreferrer">
              {job.website}
            </a>
          ) : (
            EMPTY
          )}
        </dd>
        <dt>Jobrichtung</dt>
        <dd>{job.job_field ?? EMPTY}</dd>
        <dt>Keywords</dt>
        <dd>{job.keywords.length > 0 ? job.keywords.join(', ') : EMPTY}</dd>
        <dt>Arbeitszeit</dt>
        <dd>{job.working_hours ?? EMPTY}</dd>
        <dt>Standort</dt>
        <dd>{job.location ?? EMPTY}</dd>
        <dt>Beschreibung</dt>
        <dd>{job.description ?? EMPTY}</dd>
      </dl>
    </section>
  )
}

export default JobDetail