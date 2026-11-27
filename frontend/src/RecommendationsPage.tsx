import { useCallback, useEffect, useState } from 'react'
import {
  acceptRecommendation,
  dismissRecommendation,
  getRecommendations,
  restoreRecommendation,
} from './api'
import type { RecommendationItem, RecommendationList } from './types'

type View = 'new' | 'dismissed'

function formatDate(value: string | null) {
  if (!value) {
    return null
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('de-DE')
}

function RecommendationsPage() {
  const [data, setData] = useState<RecommendationList | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [view, setView] = useState<View>('new')

  const load = useCallback(() => {
    getRecommendations()
      .then((list) => {
        setData(list)
        setError(null)
      })
      .catch((caught) =>
        setError(
          caught instanceof Error ? caught.message : 'Laden fehlgeschlagen',
        ),
      )
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function run(
    item: RecommendationItem,
    action: () => Promise<unknown>,
    message: string,
  ) {
    setBusyKey(item.key)
    setError(null)
    try {
      await action()
      setNotice(message)
      load()
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Aktion fehlgeschlagen',
      )
    } finally {
      setBusyKey(null)
    }
  }

  const items = data?.items ?? []
  const newItems = items.filter((item) => item.decision === null)
  const dismissedItems = items.filter((item) => item.decision === 'dismissed')
  const acceptedCount = items.filter(
    (item) => item.decision === 'accepted',
  ).length
  const visible = view === 'new' ? newItems : dismissedItems

  return (
    <>
      <div className="page-header">
        <h1>Empfehlung von Claude</h1>
        <button type="button" className="secondary" onClick={load}>
          Aktualisieren
        </button>
      </div>

      <p className="hint">
        Dein täglicher Claude-Task legt passende Stellen in einer eigenen Datei
        ab. Hier entscheidest du, welche als „Offen“ in deine Bewerbungen
        kommen.
      </p>

      {error && <p role="alert">{error}</p>}
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}

      {data && !data.file_exists && (
        <section className="empty-state">
          <p>
            Noch keine Empfehlungen. Claude schreibt sie in die Datei
            <br />
            <code>{data.file}</code>
          </p>
        </section>
      )}

      {data?.file_exists && (
        <>
          <div className="list-header">
            <p>
              {newItems.length} neu, {acceptedCount} übernommen,{' '}
              {dismissedItems.length} verworfen
              {data.updated && <> · Stand {formatDate(data.updated)}</>}
            </p>
            <div className="segmented" role="group" aria-label="Ansicht">
              <button
                type="button"
                aria-pressed={view === 'new'}
                onClick={() => setView('new')}
              >
                Neu
              </button>
              <button
                type="button"
                aria-pressed={view === 'dismissed'}
                onClick={() => setView('dismissed')}
              >
                Verworfen
              </button>
            </div>
          </div>

          {data.invalid_entries > 0 && (
            <p className="hint">
              {data.invalid_entries} Einträge in der Datei waren unvollständig
              und wurden übersprungen.
            </p>
          )}

          {visible.length === 0 ? (
            <section className="empty-state">
              <p>
                {view === 'new'
                  ? 'Keine neuen Empfehlungen. Schau morgen wieder vorbei.'
                  : 'Keine verworfenen Empfehlungen.'}
              </p>
            </section>
          ) : (
            <ul className="offer-list">
              {visible.map((item) => {
                const rec = item.recommendation
                const meta = [
                  rec.location,
                  rec.working_hours,
                  rec.salary,
                  rec.found_at && `gefunden am ${formatDate(rec.found_at)}`,
                ].filter(Boolean)
                return (
                  <li key={item.key} className="offer recommendation">
                    <div>
                      <h2>
                        {rec.url ? (
                          <a href={rec.url} target="_blank" rel="noreferrer">
                            {rec.title ?? rec.company}
                          </a>
                        ) : (
                          (rec.title ?? rec.company)
                        )}
                      </h2>
                      <p className="recommendation-company">{rec.company}</p>
                      {meta.length > 0 && <p>{meta.join(' · ')}</p>}
                      {rec.reason && (
                        <p className="recommendation-reason">{rec.reason}</p>
                      )}
                    </div>
                    <div className="recommendation-actions">
                      {view === 'new' ? (
                        <>
                          <button
                            type="button"
                            disabled={busyKey === item.key}
                            onClick={() =>
                              run(
                                item,
                                () => acceptRecommendation(item.key),
                                `${rec.company} ist jetzt als „Offen“ in deinen Bewerbungen.`,
                              )
                            }
                          >
                            Als offen übernehmen
                          </button>
                          <button
                            type="button"
                            className="secondary"
                            disabled={busyKey === item.key}
                            onClick={() =>
                              run(
                                item,
                                () => dismissRecommendation(item.key),
                                `${rec.company} wurde verworfen.`,
                              )
                            }
                          >
                            Verwerfen
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="secondary"
                          disabled={busyKey === item.key}
                          onClick={() =>
                            run(
                              item,
                              () => restoreRecommendation(item.key),
                              `${rec.company} ist wieder unter „Neu“.`,
                            )
                          }
                        >
                          Wiederherstellen
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </>
  )
}

export default RecommendationsPage
