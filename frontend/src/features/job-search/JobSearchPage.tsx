import { useState } from 'react'
import type { SubmitEvent } from 'react'
import {
  createJob,
  getJobOfferDetails,
  searchJobOffers,
} from '../../api/client'
import type { JobSearchQuery } from '../../api/client'
import { errorMessage } from '../../lib/errors'
import { formatDate } from '../../lib/format'
import type {
  JobCreate,
  JobOffer,
  JobOfferDetails,
  JobSearchResult,
} from '../../api/types'

const PAGE_SIZE = 25
const MAX_RESULTS = 10000
const RADIUS_OPTIONS = [0, 10, 25, 50, 100]

function offerToJob(
  offer: JobOffer,
  details: JobOfferDetails | null,
): JobCreate {
  return {
    company: offer.employer ?? offer.title,
    location: offer.location,
    status: 'open',
    website: offer.url,
    job_field: offer.job_field,
    working_hours: details?.working_hours ?? null,
    description: details?.description
      ? `${offer.title}\n\n${details.description}`
      : offer.title,
  }
}

function lastPage(result: JobSearchResult): number {
  return Math.max(Math.ceil(Math.min(result.total, MAX_RESULTS) / PAGE_SIZE), 1)
}

function JobSearchPage() {
  const [query, setQuery] = useState<JobSearchQuery>({
    query: '',
    location: '',
    radius: 25,
  })
  const [result, setResult] = useState<JobSearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState<string | null>(null)

  async function search(page: number) {
    setLoading(true)
    setError(null)
    try {
      setResult(await searchJobOffers(query, page))
    } catch (caught) {
      setError(errorMessage(caught, 'Suche fehlgeschlagen'))
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    search(1)
  }

  async function handleSave(offer: JobOffer) {
    setSaving(offer.refnr)
    setError(null)
    try {
      const details = await getJobOfferDetails(offer.refnr).catch(() => null)
      await createJob(offerToJob(offer, details))
      setSaved((current) => new Set(current).add(offer.refnr))
    } catch {
      setError('Die Stelle konnte nicht übernommen werden')
    } finally {
      setSaving(null)
    }
  }

  function saveLabel(offer: JobOffer): string {
    if (saved.has(offer.refnr)) {
      return 'Übernommen'
    }
    return saving === offer.refnr ? 'Wird übernommen' : 'In Liste übernehmen'
  }

  function updateQuery(changes: Partial<JobSearchQuery>) {
    setQuery((current) => ({ ...current, ...changes }))
  }

  return (
    <>
      <h1>Stellensuche</h1>
      <p className="hint">
        Sucht in der Jobbörse der Bundesagentur für Arbeit. Gefundene Stellen
        kannst du mit einem Klick in deine Liste übernehmen.
      </p>

      <form onSubmit={handleSubmit}>
        <label>
          Was
          <input
            value={query.query}
            onChange={(event) => updateQuery({ query: event.target.value })}
            placeholder="zum Beispiel Softwareentwickler"
          />
        </label>
        <label>
          Wo
          <input
            value={query.location}
            onChange={(event) => updateQuery({ location: event.target.value })}
            placeholder="Ort oder PLZ"
          />
        </label>
        <label>
          Umkreis
          <select
            value={query.radius}
            onChange={(event) =>
              updateQuery({ radius: Number(event.target.value) })
            }
          >
            {RADIUS_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value === 0 ? 'nur dieser Ort' : `${value} km`}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" disabled={loading}>
          {loading ? 'Suche läuft' : 'Suchen'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}

      {result && (
        <>
          <p role="status">
            {result.total.toLocaleString('de-DE')} Stellen gefunden, Seite{' '}
            {result.page} von {lastPage(result)}
          </p>

          <ul className="offer-list">
            {result.offers.map((offer) => (
              <li key={offer.refnr} className="offer">
                <div>
                  <h2>
                    <a href={offer.url} target="_blank" rel="noreferrer">
                      {offer.title}
                    </a>
                  </h2>
                  <p>
                    {[
                      offer.employer,
                      offer.location,
                      formatDate(offer.published),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSave(offer)}
                  disabled={saved.has(offer.refnr) || saving === offer.refnr}
                >
                  {saveLabel(offer)}
                </button>
              </li>
            ))}
          </ul>

          <div className="pager">
            <button
              type="button"
              onClick={() => search(result.page - 1)}
              disabled={loading || result.page <= 1}
            >
              Vorherige Seite
            </button>
            <button
              type="button"
              onClick={() => search(result.page + 1)}
              disabled={loading || result.page >= lastPage(result)}
            >
              Nächste Seite
            </button>
          </div>
        </>
      )}
    </>
  )
}

export default JobSearchPage
