import { desktop } from '../../lib/desktop'
import { formatDate } from '../../lib/format'
import type {
  DocumentKind,
  RecommendationDocument,
  RecommendationItem,
} from '../../api/types'

const DOCUMENT_LABELS: Record<DocumentKind, string> = {
  cv: 'Lebenslauf',
  cover_letter: 'Anschreiben',
}

interface RecommendationCardProps {
  item: RecommendationItem
  dismissed: boolean
  busy: boolean
  onAccept: () => void
  onDismiss: () => void
  onRestore: () => void
  onOpenDocument: (document: RecommendationDocument) => void
  onCheckCv: (document: RecommendationDocument) => void
  onOpenFolder: () => void
}

function isPdfCv(document: RecommendationDocument): boolean {
  return document.kind === 'cv' && document.extension === 'pdf'
}

function RecommendationCard({
  item,
  dismissed,
  busy,
  onAccept,
  onDismiss,
  onRestore,
  onOpenDocument,
  onCheckCv,
  onOpenFolder,
}: RecommendationCardProps) {
  const rec = item.recommendation
  const title = rec.title ?? rec.company
  const meta = [
    rec.location,
    rec.working_hours,
    rec.salary,
    rec.found_at && `gefunden am ${formatDate(rec.found_at)}`,
  ].filter(Boolean)

  return (
    <li className="offer recommendation">
      <div>
        <h2>
          {rec.url ? (
            <a href={rec.url} target="_blank" rel="noreferrer">
              {title}
            </a>
          ) : (
            title
          )}
        </h2>
        <p className="recommendation-company">{rec.company}</p>
        {meta.length > 0 && <p>{meta.join(' · ')}</p>}
        {rec.reason && <p className="recommendation-reason">{rec.reason}</p>}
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
                onClick={() => onOpenDocument(document)}
                title={document.name}
              >
                {DOCUMENT_LABELS[document.kind]} (
                {document.extension.toUpperCase()})
              </button>
            ))}
            {item.documents.filter(isPdfCv).map((document) => (
              <button
                key={`ats-${document.name}`}
                type="button"
                className="secondary small"
                onClick={() => onCheckCv(document)}
                disabled={busy}
              >
                Lebenslauf per ATS prüfen
              </button>
            ))}
            {desktop && item.folder_path && (
              <button
                type="button"
                className="secondary small"
                onClick={onOpenFolder}
              >
                Ordner öffnen
              </button>
            )}
          </div>
        ) : (
          <p className="hint">Noch keine Unterlagen im Ordner.</p>
        )}
        {rec.cv_layout && <p className="hint">Lebenslauf {rec.cv_layout}</p>}
      </div>
      <div className="recommendation-actions">
        {dismissed ? (
          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={onRestore}
          >
            Wiederherstellen
          </button>
        ) : (
          <>
            <button type="button" disabled={busy} onClick={onAccept}>
              Als offen übernehmen
            </button>
            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={onDismiss}
            >
              Verwerfen
            </button>
          </>
        )}
      </div>
    </li>
  )
}

export default RecommendationCard
