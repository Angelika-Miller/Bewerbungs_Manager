import StorageForm from '../components/StorageForm'
import type { ConfigStatus } from '../api/types'

interface SetupPageProps {
  current: ConfigStatus
  onDone: () => void
}

function SetupPage({ current, onDone }: SetupPageProps) {
  return (
    <>
      <h1>Speicherung einrichten</h1>
      <StorageForm current={current} onDone={onDone} />
    </>
  )
}

export default SetupPage
