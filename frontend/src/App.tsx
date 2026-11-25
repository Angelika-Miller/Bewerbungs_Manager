import { useEffect, useState } from 'react'
import { getJobs } from './api'
import type { Job } from './types'
import JobForm from './JobForm'
import StatusBadge from './StatusBadge'

function App() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getJobs()
      .then(setJobs)
      .catch(() => setError('Backend nicht erreichbar'))
  }, [])
  return (
    <main>
      <h1>Bewerbungs-Manager</h1>

      {error && <p>{error}</p>}
      <JobForm onCreated={(job) => setJobs((current) => [...current, job])} />
      <table>
        <thead>
          <tr>
            <th>Firma</th>
            <th>Standort</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>{job.company}</td>
              <td>{job.location}</td>
              <td>
                <StatusBadge status={job.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}

export default App
