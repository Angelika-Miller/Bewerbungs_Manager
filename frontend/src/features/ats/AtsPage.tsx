import { useState } from 'react'
import { useLocation } from 'react-router'
import type { ChangeEvent } from 'react'
import { checkResume } from '../../api/client'
import { errorMessage } from '../../lib/errors'
import type { AtsResult, Severity } from '../../api/types'
import './ats.css'

interface AtsLocationState {
  result?: AtsResult
  fileName?: string
}

const SEVERITY: Record<Severity, { icon: string; label: string }> = {
  error: { icon: '✕', label: 'Problem' },
  warning: { icon: '!', label: 'Hinweis' },
  info: { icon: 'i', label: 'Tipp' },
}

function AtsPage() {
  const location = useLocation()
  const initial = (location.state ?? {}) as AtsLocationState
  const [fileName, setFileName] = useState<string | null>(
    initial.fileName ?? null,
  )
  const [result, setResult] = useState<AtsResult | null>(initial.result ?? null)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }
    setFileName(file.name)
    setResult(null)
    setError(null)
    setChecking(true)
    try {
      setResult(await checkResume(file))
    } catch (caught) {
      setError(errorMessage(caught, 'Prüfung fehlgeschlagen'))
    } finally {
      setChecking(false)
      event.target.value = ''
    }
  }

  const problems = result?.issues.filter((issue) => issue.severity !== 'info')

  return (
    <>
      <h1>ATS-Prüfung</h1>
      <p>
        Prüft, ob ein Bewerbungsmanagementsystem (ATS) deinen Lebenslauf lesen
        kann. Die Datei wird nur geprüft und nirgends gespeichert.
      </p>

      <div className="filter-bar">
        <label>
          Lebenslauf als PDF
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFile}
            disabled={checking}
          />
        </label>
      </div>

      {checking && <p role="status">{fileName} wird geprüft</p>}
      {error && <p role="alert">{error}</p>}

      {result && (
        <>
          <section className="ats-summary" role="status">
            <h2>{fileName}</h2>
            <p>
              {result.page_count} {result.page_count === 1 ? 'Seite' : 'Seiten'}
              , {result.word_count} Wörter erkannt.{' '}
              {problems?.length === 0
                ? 'Keine Probleme gefunden.'
                : `${problems?.length} Stellen solltest du dir ansehen.`}
            </p>
          </section>

          {result.issues.length > 0 && (
            <ul className="issue-list">
              {result.issues.map((issue, index) => (
                <li key={index} className={`issue issue-${issue.severity}`}>
                  <span className="issue-icon" aria-hidden="true">
                    {SEVERITY[issue.severity].icon}
                  </span>
                  <div>
                    <strong>{SEVERITY[issue.severity].label}</strong>
                    {issue.page !== null && <> auf Seite {issue.page}</>}:{' '}
                    {issue.message}
                    {issue.snippet && <code>{issue.snippet}</code>}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <h2>So liest ein ATS deinen Lebenslauf</h2>
          <p className="hint">
            Der Text erscheint in der Reihenfolge, in der ihn ein Programm
            ausliest. Stehen Abschnitte durcheinander, ist das Layout zu
            verschachtelt.
          </p>
          {result.pages.map((page) => (
            <section key={page.number} className="reading-order">
              <h3>Seite {page.number}</h3>
              <pre>{page.text || '(kein Text erkannt)'}</pre>
            </section>
          ))}
        </>
      )}
    </>
  )
}

export default AtsPage
