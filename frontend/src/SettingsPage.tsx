import RecommendationsFolderForm from './RecommendationsFolderForm'
import SetupPage from './SetupPage'
import type { ConfigStatus } from './types'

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
      <SetupPage current={config} onDone={onSetupDone} embedded />
      <h2>Empfehlungen von Claude</h2>
      <RecommendationsFolderForm
        current={config.recommendations_dir}
        onSaved={onFolderSaved}
      />
    </>
  )
}

export default SettingsPage
