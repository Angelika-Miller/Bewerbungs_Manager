import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { saveConfig } from '../api/client'
import type { ConfigStatus, StorageType } from '../api/types'

const OPTIONS: { value: StorageType; label: string; hint: string }[] = [
  {
    value: 'sqlite',
    label: 'SQLite',
    hint: 'Eine Datenbankdatei auf diesem Rechner. Empfohlen.',
  },
  {
    value: 'json',
    label: 'JSON-Datei',
    hint: 'Eine lesbare Textdatei, gut zum Nachschauen.',
  },
  {
    value: 'sqlserver',
    label: 'SQL Server',
    hint: 'Eine vorhandene SQL Server Datenbank mit Windows-Anmeldung.',
  },
]

interface SetupPageProps {
  current: ConfigStatus | null
  onDone: () => void
  embedded?: boolean
}

function SetupPage({ current, onDone, embedded = false }: SetupPageProps) {
  const Heading = embedded ? 'h2' : 'h1'
  const [storage, setStorage] = useState<StorageType>(
    current?.storage ?? 'sqlite',
  )
  const [server, setServer] = useState('localhost\\SQLEXPRESS')
  const [database, setDatabase] = useState('BewerbungsManager')
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setResult(null)
    try {
      const status = await saveConfig({
        storage,
        sqlserver: storage === 'sqlserver' ? { server, database } : null,
      })
      setResult(status.message)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unbekannter Fehler')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Heading>Speicherung einrichten</Heading>
      <p>Wähle, wo deine Bewerbungen gespeichert werden sollen.</p>

      <form onSubmit={handleSubmit} className="setup-form">
        <fieldset>
          <legend>Speicherort</legend>
          {OPTIONS.map((option) => (
            <label key={option.value} className="choice">
              <input
                type="radio"
                name="storage"
                value={option.value}
                checked={storage === option.value}
                onChange={() => setStorage(option.value)}
              />
              <span>
                <strong>{option.label}</strong>
                <br />
                {option.hint}
              </span>
            </label>
          ))}
        </fieldset>

        {storage === 'sqlserver' && (
          <fieldset>
            <legend>SQL Server</legend>
            <label>
              Server
              <input
                value={server}
                onChange={(event) => setServer(event.target.value)}
                required
              />
            </label>
            <label>
              Datenbank
              <input
                value={database}
                onChange={(event) => setDatabase(event.target.value)}
                required
              />
            </label>
            <p className="hint">
              Die Anmeldung läuft über dein Windows-Konto, es wird kein Passwort
              gespeichert. Fehlt die Datenbank, wird sie angelegt. Nötig sind
              der „ODBC Driver 18 for SQL Server“ und das Paket pyodbc.
            </p>
          </fieldset>
        )}

        <button type="submit" disabled={saving}>
          {saving
            ? 'Verbindung wird getestet'
            : 'Verbindung testen und speichern'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}

      {result && (
        <section role="status">
          <p>{result}</p>
          <button type="button" onClick={onDone}>
            Weiter zu den Bewerbungen
          </button>
        </section>
      )}
    </>
  )
}

export default SetupPage
