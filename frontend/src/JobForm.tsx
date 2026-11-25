import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { createJob } from './api'
import type {Job, Status} from './types'

interface JobFormProps{
    onCreated: (job: Job) => void
}

function JobForm({ onCreated }: JobFormProps) {
    const [company, setCompany] = useState('')
    const [location, setLocation] = useState('')
    const [status, setStatus] = useState<Status>('open')
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        try{
            const job = await createJob({
                company,
                location: location || null,
                status,
                
            })
            onCreated(job)
            setCompany('')
            setLocation('')
            setStatus('open')
            setError(null)
        } catch {
            setError('Speichern fehlgeschlagen')
        }        
    }

    return(
  <form onSubmit={handleSubmit}>
      <label>
        Firma
        <input
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          required
        />
      </label>
      <label>
        Standort
        <input
          value={location}
          onChange={(event) => setLocation(event.target.value)}
        />
      </label>
      <label>
        Status
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as Status)}
        >
          <option value="open">Offen</option>
          <option value="applied">Beworben</option>
          <option value="rejected">Abgelehnt</option>
          <option value="interview">Vorstellungsgespräch</option>
        </select>
      </label>
      <button type="submit">Hinzufügen</button>
      {error && <p>{error}</p>}
    </form>       
    )
}

export default JobForm