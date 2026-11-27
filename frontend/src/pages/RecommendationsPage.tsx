import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  acceptRecommendation,
  checkRecommendationCv,
  dismissRecommendation,
  getRecommendations,
  recommendationDocumentUrl,
  restoreRecommendation,
} from '../api/client'
import { desktop } from '../lib/desktop'
import RecommendationsFolderForm from '../components/RecommendationsFolderForm'
import type {
  RecommendationDocument,
  RecommendationItem,
  RecommendationList,
} from '../api/types'

const DOCUMENT_LABELS: Record<RecommendationDocument['kind'], string> = {
  cv: 'Lebenslauf',
  cover_letter: 'Anschreiben',
}

interface RecommendationsPageProps {
  onFolderSaved: () => void
}

type View = 'new' | 'dismissed'

function formatDate(value: string | null) {
  if (!value) {
    return null
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('de-DE')
}

function RecommendationsPage({ onFolderSaved }: RecommendationsPageProps) {
  const navigate = useNavigate()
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

  async function openDocument(
    item: RecommendationItem,
    document: RecommendationDocument,
  ) {
    if (desktop) {
      const problem = await desktop.openPath(document.path)
      if (problem) {
        setError(problem)
      }
      return
    }
    window.open(recommendationDocumentUrl(item.key, document.name), '_blank')
  }

  async function openFolder(item: RecommendationItem) {
    if (desktop && item.folder_path) {
      const problem = await desktop.openPath(item.folder_path)
      if (problem) {
        setError(problem)
      }
    }
  }

  async function checkCv(
    item: RecommendationItem,
    document: RecommendationDocument,
  ) {
    setBusyKey(item.key)
    setError(null)
    try {
      const result = await checkRecommendationCv(item.key, document.name)
      navigate('/ats', { state: { result, fileName: document.name } })
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'ATS-Prüfung fehlgeschlagen',
      )
      setBusyKey(null)
    }
  }

  function handleFolderSaved() {
    onFolderSaved()
    load()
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

      {data && !data.configured && (
        <RecommendationsFolderForm current={null} onSaved={handleFolderSaved} />
      )}

      {data?.configured && (
        <p className="folder-line">
          Ordner: <code>{data.folder}</code>{' '}
          <Link to="/einstellungen">ändern</Link>
        </p>
      )}

      {data?.configured && !data.file_exists && (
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
                      {rec.keywords.length > 0 && (
                        <ul className="keyword-list" aria-label="Keywords">
                          {rec.keywords.map((keyword) => (
                            <li key={keyword}>{keyword}</li>
                          ))}
                        </ul>
                      )}
                      {item.documents.length > 0 ? (
                        <div className="document-row">
                          {item.documents.map((document) => (
                            <button
                              key={document.name}
                              type="button"
                              className="secondary small"
                              onClick={() => openDocument(item, document)}
                              title={document.name}
                            >
                              {DOCUMENT_LABELS[document.kind]} (
                              {document.extension.toUpperCase()})
                            </button>
                          ))}
                          {item.documents
                            .filter(
                              (document) =>
                                document.kind === 'cv' &&
                                document.extension === 'pdf',
                            )
                            .map((document) => (
                              <button
                                key={`ats-${document.name}`}
                                type="button"
                                className="secondary small"
                                onClick={() => checkCv(item, document)}
                                disabled={busyKey === item.key}
                              >
                                Lebenslauf per ATS prüfen
                              </button>
                            ))}
                          {desktop && item.folder_path && (
                            <button
                              type="button"
                              className="secondary small"
                              onClick={() => openFolder(item)}
                            >
                              Ordner öffnen
                            </button>
                          )}
                        </div>
                      ) : (
                        <p className="hint">Noch keine Unterlagen im Ordner.</p>
                      )}
                      {rec.cv_layout && (
                        <p className="hint">Lebenslauf {rec.cv_layout}</p>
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
