import { useEffect, useState } from 'react'
import { getJobs } from './api'
import { EMPTY_FILTER, matchesFilter } from './filter'
import type { JobFilterValues } from './filter'
import JobDetail from './JobDetail'
import JobFilter from './JobFilter'
import JobForm from './JobForm'
import StatusBadge from './StatusBadge'
import type { Job } from './types'
import { useTheme } from './useTheme'

function App() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<JobFilterValues>(EMPTY_FILTER)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const { theme, toggleTheme } = useTheme()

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

  function removeJob(id: number) {
    setJobs((current) => current.filter((job) => job.id !== id))
    setSelectedId(null)
  }

  return (
    <main>
      <header>
        <h1>Bewerbungs-Manager</h1>
        <button type="button" onClick={toggleTheme}>
          {theme === 'light' ? 'Dunkles Design' : 'Helles Design'}
        </button>
      </header>

      {error && <p>{error}</p>}

      {selectedJob ? (
        <JobDetail
          job={selectedJob}
          onBack={() => setSelectedId(null)}
          onUpdated={replaceJob}
          onDeleted={removeJob}
        />
      ) : (
        <>
          <JobForm
            onCreated={(job) => setJobs((current) => [...current, job])}
          />

          <JobFilter value={filter} onChange={setFilter} />

          <p>
            {visibleJobs.length} von {jobs.length} Bewerbungen
          </p>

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
        </>
      )}
    </main>
  )
}

export default App