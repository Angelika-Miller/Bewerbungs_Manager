import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { downloadJobsExcel, getJobs, importJobsExcel } from '../../api/client'
import { useAsyncData } from '../../hooks/useAsyncData'
import { errorMessage } from '../../lib/errors'
import { EMPTY_FILTER, matchesFilter } from './filter'
import { sortByStatus } from '../../lib/status'
import type { JobFilterValues } from './filter'
import JobDetail from './JobDetail'
import JobFilter from './JobFilter'
import JobFormDialog from './JobFormDialog'
import JobTable from './JobTable'
import type { ImportResult, Job } from '../../api/types'
import './jobs.css'

function upsert(jobs: Job[], saved: Job): Job[] {
  return jobs.some((job) => job.id === saved.id)
    ? jobs.map((job) => (job.id === saved.id ? saved : job))
    : [...jobs, saved]
}

function importNotice(result: ImportResult): string {
  const parts = [`${result.imported} Bewerbungen importiert`]
  if (result.duplicates > 0) {
    parts.push(`${result.duplicates} schon vorhanden und übersprungen`)
  }
  return `${parts.join(', ')}.`
}

function uniqueJobFields(jobs: Job[]): string[] {
  const fields = jobs
    .map((job) => job.job_field)
    .filter((field): field is string => Boolean(field))
  return [...new Set(fields)]
}

function JobsPage() {
  const loaded = useAsyncData(getJobs, 'Backend nicht erreichbar')
  const jobs = loaded.data ?? []
  const [actionError, setActionError] = useState<string | null>(null)
  const error = actionError ?? loaded.error
  const [notice, setNotice] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)
  const importInput = useRef<HTMLInputElement>(null)
  const [filter, setFilter] = useState<JobFilterValues>(EMPTY_FILTER)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [editing, setEditing] = useState<Job | 'new' | null>(null)

  const visibleJobs = sortByStatus(
    jobs.filter((job) => matchesFilter(job, filter)),
  )
  const selectedJob = jobs.find((job) => job.id === selectedId)

  function storeJob(saved: Job) {
    loaded.update((current) => upsert(current, saved))
  }

  function handleSaved(saved: Job) {
    storeJob(saved)
    setEditing(null)
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    setImporting(true)
    setActionError(null)
    setNotice(null)
    try {
      const result = await importJobsExcel(file)
      loaded.reload()
      setNotice(importNotice(result))
    } catch (caught) {
      setActionError(errorMessage(caught, 'Excel-Import fehlgeschlagen'))
    } finally {
      setImporting(false)
    }
  }

  function removeJob(id: number) {
    loaded.update((current) => current.filter((job) => job.id !== id))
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
          onUpdated={storeJob}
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
                    setActionError('Excel-Export fehlgeschlagen'),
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
            <JobTable jobs={visibleJobs} onSelect={setSelectedId} />
          )}
        </>
      )}

      {editing !== null && (
        <JobFormDialog
          job={editing === 'new' ? null : editing}
          knownJobFields={uniqueJobFields(jobs)}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}

export default JobsPage
