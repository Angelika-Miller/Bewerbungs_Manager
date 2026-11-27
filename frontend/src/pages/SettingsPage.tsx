import RecommendationsFolderForm from '../components/RecommendationsFolderForm'
import StorageForm from '../components/StorageForm'
import type { ConfigStatus } from '../api/types'

interface SettingsPageProps {
  config: ConfigStatus
  onSetupDone: () => void
  onFolderSaved: () => void
}

function SettingsPage({
  config,
  onSetupDone,
  onFolderSaved,
}: SettingsPageProps) {
  return (
    <>
      <h1>Einstellungen</h1>
      <h2>Speicherung einrichten</h2>
      <StorageForm current={config} onDone={onSetupDone} />
      <h2>Empfehlungen von Claude</h2>
      <RecommendationsFolderForm
        current={config.recommendations_dir}
        onSaved={onFolderSaved}
      />
    </>
  )
}

export default SettingsPage
