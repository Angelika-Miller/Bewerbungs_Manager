import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, SubmitEvent } from 'react'
import { createJob, updateJob } from '../api/client'
import { STATUS_LABELS, STATUSES } from '../lib/status'
import type { Job, JobCreate, Status } from '../api/types'

const DEFAULT_JOB_FIELDS = [
  'Softwareentwicklung',
  'IT-Support',
  'Systemadministration',
  'Datenanalyse',
  'Projektmanagement',
]

const WORKING_HOURS = [
  'Vollzeit',
  'Teilzeit',
  'Homeoffice',
  'Minijob',
  'Werkstudent',
]

interface FormValues {
  company: string
  status: Status
  location: string
  contact_person: string
  website: string
  job_field: string
  keywords: string
  working_hours: string
  description: string
}

function toFormValues(job: Job | null): FormValues {
  return {
    company: job?.company ?? '',
    status: job?.status ?? 'open',
    location: job?.location ?? '',
    contact_person: job?.contact_person ?? '',
    website: job?.website ?? '',
    job_field: job?.job_field ?? '',
    keywords: job?.keywords.join(', ') ?? '',
    working_hours: job?.working_hours ?? '',
    description: job?.description ?? '',
  }
}

function optional(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function normalizeWebsite(value: string): string | null {
  const trimmed = optional(value)
  if (trimmed === null || /^https?:\/\//i.test(trimmed)) {
    return trimmed
  }
  return `https://${trimmed}`
}

function toPayload(values: FormValues): JobCreate {
  return {
    company: values.company.trim(),
    status: values.status,
    location: optional(values.location),
    contact_person: optional(values.contact_person),
    website: normalizeWebsite(values.website),
    job_field: optional(values.job_field),
    keywords: values.keywords
      .split(',')
      .map((keyword) => keyword.trim())
      .filter((keyword) => keyword !== ''),
    working_hours: optional(values.working_hours),
    description: optional(values.description),
  }
}

interface JobFormDialogProps {
  job: Job | null
  knownJobFields: string[]
  onClose: () => void
  onSaved: (job: Job) => void
}

function JobFormDialog({
  job,
  knownJobFields,
  onClose,
  onSaved,
}: JobFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [values, setValues] = useState<FormValues>(() => toFormValues(job))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const jobFields = [...new Set([...DEFAULT_JOB_FIELDS, ...knownJobFields])]

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  function update(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      onClose()
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const payload = toPayload(values)
      const saved = job
        ? await updateJob(job.id, payload)
        : await createJob(payload)
      onSaved(saved)
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Speichern fehlgeschlagen',
      )
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="job-dialog"
      aria-labelledby="job-dialog-title"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <form className="dialog-form" onSubmit={handleSubmit}>
        <h2 id="job-dialog-title" className="full">
          {job ? 'Bewerbung bearbeiten' : 'Bewerbung hinzufügen'}
        </h2>

        <label>
          Firma (Pflichtfeld)
          <input
            value={values.company}
            onChange={(event) => update('company', event.target.value)}
            required
            autoFocus
          />
        </label>
        <label>
          Status
          <select
            value={values.status}
            onChange={(event) => update('status', event.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Standort
          <input
            value={values.location}
            onChange={(event) => update('location', event.target.value)}
            placeholder="zum Beispiel Stuttgart"
          />
        </label>
        <label>
          Arbeitszeit
          <input
            list="working-hours-options"
            value={values.working_hours}
            onChange={(event) => update('working_hours', event.target.value)}
            placeholder="Vollzeit, Teilzeit"
          />
          <datalist id="working-hours-options">
            {WORKING_HOURS.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        </label>
        <label>
          Ansprechpartner
          <input
            value={values.contact_person}
            onChange={(event) => update('contact_person', event.target.value)}
          />
        </label>
        <label>
          Webseite der Stelle
          <input
            value={values.website}
            onChange={(event) => update('website', event.target.value)}
            placeholder="firma.de/karriere"
            inputMode="url"
          />
        </label>
        <label>
          Jobrichtung
          <input
            list="job-field-options"
            value={values.job_field}
            onChange={(event) => update('job_field', event.target.value)}
            placeholder="auswählen oder eigene eingeben"
          />
          <datalist id="job-field-options">
            {jobFields.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        </label>
        <label>
          Keywords
          <input
            value={values.keywords}
            onChange={(event) => update('keywords', event.target.value)}
            placeholder="mit Komma trennen: C#, SQL, React"
          />
        </label>
        <label className="full">
          Beschreibung
          <textarea
            rows={5}
            value={values.description}
            onChange={(event) => update('description', event.target.value)}
          />
        </label>

        {error && (
          <p role="alert" className="full form-error">
            {error}
          </p>
        )}

        <div className="dialog-actions full">
          <button type="button" className="secondary" onClick={onClose}>
            Abbrechen
          </button>
          <button type="submit" disabled={saving}>
            {saving ? 'Wird gespeichert' : 'Speichern'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

export default JobFormDialog
