import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { createJob, getJobOfferDetails, searchJobOffers } from '../api/client'
import type { JobOffer, JobSearchResult } from '../api/types'

const PAGE_SIZE = 25
const MAX_RESULTS = 10000

function formatDate(value: string | null) {
  if (!value) {
    return null
  }
  return new Date(value).toLocaleDateString('de-DE')
}

function JobSearchPage() {
  const [what, setWhat] = useState('')
  const [where, setWhere] = useState('')
  const [radius, setRadius] = useState(25)
  const [result, setResult] = useState<JobSearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState<string | null>(null)

  async function search(page: number) {
    setLoading(true)
    setError(null)
    try {
      setResult(await searchJobOffers(what, where, radius, page))
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Suche fehlgeschlagen',
      )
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
      await createJob({
        company: offer.employer ?? offer.title,
        location: offer.location,
        status: 'open',
        website: offer.url,
        job_field: offer.job_field,
        working_hours: details?.working_hours ?? null,
        description: details?.description
          ? `${offer.title}\n\n${details.description}`
          : offer.title,
      })
      setSaved((current) => new Set(current).add(offer.refnr))
    } catch {
      setError('Die Stelle konnte nicht übernommen werden')
    } finally {
      setSaving(null)
    }
  }

  const lastPage = result
    ? Math.ceil(Math.min(result.total, MAX_RESULTS) / PAGE_SIZE)
    : 1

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
            value={what}
            onChange={(event) => setWhat(event.target.value)}
            placeholder="zum Beispiel Softwareentwickler"
          />
        </label>
        <label>
          Wo
          <input
            value={where}
            onChange={(event) => setWhere(event.target.value)}
            placeholder="Ort oder PLZ"
          />
        </label>
        <label>
          Umkreis
          <select
            value={radius}
            onChange={(event) => setRadius(Number(event.target.value))}
          >
            {[0, 10, 25, 50, 100].map((value) => (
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
            {result.page} von {Math.max(lastPage, 1)}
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
                  {saved.has(offer.refnr)
                    ? 'Übernommen'
                    : saving === offer.refnr
                      ? 'Wird übernommen'
                      : 'In Liste übernehmen'}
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
              disabled={loading || result.page >= lastPage}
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
