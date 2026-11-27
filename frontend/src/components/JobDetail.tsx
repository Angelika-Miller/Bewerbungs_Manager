import { useState } from 'react'
import { deleteJob, updateStatus } from '../api/client'
import { STATUS_LABELS, STATUSES } from '../lib/status'
import StatusBadge from './StatusBadge'
import type { Job, Status } from '../api/types'

const EMPTY = 'Keine Angabe'

interface JobDetailProps {
  job: Job
  onBack: () => void
  onUpdated: (job: Job) => void
  onDeleted: (id: number) => void
  onEdit: () => void
}

function JobDetail({
  job,
  onBack,
  onUpdated,
  onDeleted,
  onEdit,
}: JobDetailProps) {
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
  async function handleDelete() {
    if (!window.confirm(`${job.company} wirklich löschen?`)) {
      return
    }
    try {
      await deleteJob(job.id)
      onDeleted(job.id)
    } catch {
      setError('Löschen fehlgeschlagen')
    }
  }
  return (
    <>
      <button type="button" className="link-button back" onClick={onBack}>
        ← Zurück zur Liste
      </button>
      <section className="detail">
        <div className="detail-header">
          <h2>{job.company}</h2>
          <StatusBadge status={job.status} />
        </div>

        <label>
          Status ändern
          <select
            value={job.status}
            onChange={(event) =>
              handleStatusChange(event.target.value as Status)
            }
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        {error && <p role="alert">{error}</p>}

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
          <dd className="description">{job.description ?? EMPTY}</dd>
        </dl>
        <div className="detail-actions">
          <button type="button" onClick={onEdit}>
            Bearbeiten
          </button>
          <button type="button" className="danger" onClick={handleDelete}>
            Löschen
          </button>
        </div>
      </section>
    </>
  )
}

export default JobDetail
