import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { setRecommendationsDir } from '../../api/client'
import { desktop } from '../../lib/desktop'
import { errorMessage } from '../../lib/errors'
import './recommendations.css'

interface RecommendationsFolderFormProps {
  current: string | null
  onSaved: (folder: string) => void
}

function RecommendationsFolderForm({
  current,
  onSaved,
}: RecommendationsFolderFormProps) {
  const [path, setPath] = useState(current ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  async function save(target: string) {
    setSaving(true)
    setError(null)
    setSaved(null)
    try {
      const status = await setRecommendationsDir(target)
      const folder = status.recommendations_dir ?? target
      setPath(folder)
      setSaved(folder)
      onSaved(folder)
    } catch (caught) {
      setError(errorMessage(caught, 'Speichern fehlgeschlagen'))
    } finally {
      setSaving(false)
    }
  }

  async function handleBrowse() {
    const chosen = await desktop?.chooseFolder()
    if (chosen) {
      await save(chosen)
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    save(path)
  }

  return (
    <form className="setup-form" onSubmit={handleSubmit}>
      <fieldset>
        <legend>Ordner für Claude-Empfehlungen</legend>
        <p className="hint">
          Wähle, wo der Ordner „Claude_Empfehlungen“ liegen soll. Er wird dort
          angelegt, falls er fehlt. Dein Claude-Task legt darin die Empfehlungen
          und pro Stelle einen Unterordner mit Lebenslauf und Anschreiben ab.
        </p>
        <div className="folder-row">
          <label className="folder-input">
            Speicherort
            <input
              value={path}
              onChange={(event) => setPath(event.target.value)}
              placeholder="C:\Users\...\Dokumente"
              required
            />
          </label>
          {desktop && (
            <button
              type="button"
              className="secondary"
              onClick={handleBrowse}
              disabled={saving}
            >
              Durchsuchen
            </button>
          )}
        </div>
      </fieldset>
      <button type="submit" disabled={saving}>
        {saving ? 'Wird gespeichert' : 'Ordner speichern'}
      </button>
      {error && <p role="alert">{error}</p>}
      {saved && (
        <p role="status" className="notice">
          Gespeichert: {saved}
        </p>
      )}
    </form>
  )
}

export default RecommendationsFolderForm
