import { useEffect, useState } from 'react'
import { downloadJobsExcel, getJobs } from './api'
import { EMPTY_FILTER, matchesFilter } from './filter'
import type { JobFilterValues } from './filter'
import JobDetail from './JobDetail'
import JobFilter from './JobFilter'
import JobFormDialog from './JobFormDialog'
import StatusBadge from './StatusBadge'
import type { Job } from './types'

function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<JobFilterValues>(EMPTY_FILTER)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [editing, setEditing] = useState<Job | 'new' | null>(null)

  useEffect(() => {
    getJobs()
      .then(setJobs)
      .catch(() => setError('Backend nicht erreichbar'))
  }, [])

  const visibleJobs = jobs.filter((job) => matchesFilter(job, filter))
  const selectedJob = jobs.find((job) => job.id === selectedId)

  function replaceJob(updated: Job) {
    setJobs((current) =>
      current.map((job) => (job.id === updated.id ? updated : job)),
    )
  }

  function handleSaved(saved: Job) {
    setJobs((current) =>
      current.some((job) => job.id === saved.id)
        ? current.map((job) => (job.id === saved.id ? saved : job))
        : [...current, saved],
    )
    setEditing(null)
  }

  const knownJobFields = [
    ...new Set(
      jobs
        .map((job) => job.job_field)
        .filter((field): field is string => Boolean(field)),
    ),
  ]

  function removeJob(id: number) {
    setJobs((current) => current.filter((job) => job.id !== id))
    setSelectedId(null)
  }

  return (
    <>
      <div className="page-header">
        <h1>Bewerbungen</h1>
        {!selectedJob && (
          <button type="button" onClick={() => setEditing('new')}>
            + Bewerbung hinzufügen
          </button>
        )}
      </div>

      {error && <p role="alert">{error}</p>}

      {selectedJob ? (
        <JobDetail
          job={selectedJob}
          onBack={() => setSelectedId(null)}
          onUpdated={replaceJob}
          onDeleted={removeJob}
          onEdit={() => setEditing(selectedJob)}
        />
      ) : (
        <>
          <JobFilter value={filter} onChange={setFilter} />

          <div className="list-header">
            <p>
              {visibleJobs.length} von {jobs.length} Bewerbungen
            </p>
            <button
              type="button"
              className="secondary"
              onClick={() =>
                downloadJobsExcel().catch(() =>
                  setError('Excel-Export fehlgeschlagen'),
                )
              }
              disabled={jobs.length === 0}
            >
              Als Excel exportieren
            </button>
          </div>

          {jobs.length === 0 ? (
            <section className="empty-state">
              <p>
                Noch keine Bewerbungen. Lege die erste über „Bewerbung
                hinzufügen“ an oder übernimm eine Stelle aus der Stellensuche.
              </p>
            </section>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Firma</th>
                  <th>Standort</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleJobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => setSelectedId(job.id)}
                      >
                        {job.company}
                      </button>
                    </td>
                    <td>{job.location}</td>
                    <td>
                      <StatusBadge status={job.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {editing !== null && (
        <JobFormDialog
          job={editing === 'new' ? null : editing}
          knownJobFields={knownJobFields}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </>
  )
}

export default JobsPage
