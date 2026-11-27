import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { downloadJobsExcel, getJobs, importJobsExcel } from '../api/client'
import { EMPTY_FILTER, matchesFilter } from '../lib/filter'
import type { JobFilterValues } from '../lib/filter'
import JobDetail from '../components/JobDetail'
import JobFilter from '../components/JobFilter'
import JobFormDialog from '../components/JobFormDialog'
import StatusBadge from '../components/StatusBadge'
import type { Job } from '../api/types'

function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)
  const importInput = useRef<HTMLInputElement>(null)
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

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    setImporting(true)
    setError(null)
    setNotice(null)
    try {
      const result = await importJobsExcel(file)
      setJobs(await getJobs())
      const parts = [`${result.imported} Bewerbungen importiert`]
      if (result.duplicates > 0) {
        parts.push(`${result.duplicates} schon vorhanden und übersprungen`)
      }
      setNotice(`${parts.join(', ')}.`)
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Excel-Import fehlgeschlagen',
      )
    } finally {
      setImporting(false)
    }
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
    <div className={selectedJob ? undefined : 'page-fill'}>
      <div className="page-header">
        <h1>Bewerbungen</h1>
        {!selectedJob && (
          <button type="button" onClick={() => setEditing('new')}>
            + Bewerbung hinzufügen
          </button>
        )}
      </div>

      {error && <p role="alert">{error}</p>}
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}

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
            <div className="list-actions">
              <input
                ref={importInput}
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={handleImport}
                hidden
              />
              <button
                type="button"
                className="secondary"
                onClick={() => importInput.current?.click()}
                disabled={importing}
                title="Einträge ohne Status werden als Beworben übernommen"
              >
                {importing ? 'Wird importiert' : 'Excel importieren'}
              </button>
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
          </div>

          {jobs.length === 0 ? (
            <section className="empty-state">
              <p>
                Noch keine Bewerbungen. Lege die erste über „Bewerbung
                hinzufügen“ an oder übernimm eine Stelle aus der Stellensuche.
              </p>
            </section>
          ) : (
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
    </div>
  )
}

export default JobsPage
