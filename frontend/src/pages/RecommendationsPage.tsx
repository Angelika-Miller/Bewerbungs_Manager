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
import { errorMessage } from '../lib/errors'
import { formatDate } from '../lib/format'
import RecommendationCard from '../components/RecommendationCard'
import RecommendationsFolderForm from '../components/RecommendationsFolderForm'
import type {
  RecommendationDocument,
  RecommendationItem,
  RecommendationList,
} from '../api/types'

interface RecommendationsPageProps {
  onFolderSaved: () => void
}

type View = 'new' | 'dismissed'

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
      .catch((caught) => setError(errorMessage(caught, 'Laden fehlgeschlagen')))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function run(
    item: RecommendationItem,
    action: (key: string) => Promise<unknown>,
    message: string,
  ) {
    setBusyKey(item.key)
    setError(null)
    try {
      await action(item.key)
      setNotice(message)
      load()
    } catch (caught) {
      setError(errorMessage(caught, 'Aktion fehlgeschlagen'))
    } finally {
      setBusyKey(null)
    }
  }

  async function openOnDesktop(path: string) {
    const problem = await desktop?.openPath(path)
    if (problem) {
      setError(problem)
    }
  }

  function openDocument(
    item: RecommendationItem,
    document: RecommendationDocument,
  ) {
    if (desktop) {
      openOnDesktop(document.path)
      return
    }
    window.open(recommendationDocumentUrl(item.key, document.name), '_blank')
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
      setError(errorMessage(caught, 'ATS-Prüfung fehlgeschlagen'))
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
                const company = item.recommendation.company
                return (
                  <RecommendationCard
                    key={item.key}
                    item={item}
                    dismissed={view === 'dismissed'}
                    busy={busyKey === item.key}
                    onAccept={() =>
                      run(
                        item,
                        acceptRecommendation,
                        `${company} ist jetzt als „Offen“ in deinen Bewerbungen.`,
                      )
                    }
                    onDismiss={() =>
                      run(
                        item,
                        dismissRecommendation,
                        `${company} wurde verworfen.`,
                      )
                    }
                    onRestore={() =>
                      run(
                        item,
                        restoreRecommendation,
                        `${company} ist wieder unter „Neu“.`,
                      )
                    }
                    onOpenDocument={(document) => openDocument(item, document)}
                    onCheckCv={(document) => checkCv(item, document)}
                    onOpenFolder={() =>
                      item.folder_path && openOnDesktop(item.folder_path)
                    }
                  />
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
