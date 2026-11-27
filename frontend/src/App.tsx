import { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import { getConfig } from './api'
import { desktop } from './desktop'
import TitleBar from './TitleBar'
import AtsPage from './AtsPage'
import JobSearchPage from './JobSearchPage'
import JobsPage from './JobsPage'
import RecommendationsPage from './RecommendationsPage'
import SettingsPage from './SettingsPage'
import SetupPage from './SetupPage'
import Sidebar from './Sidebar'
import StatisticsPage from './StatisticsPage'
import type { ConfigStatus } from './types'
import { useTheme } from './useTheme'

function AppContent() {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [config, setConfig] = useState<ConfigStatus | null>(null)
  const [offline, setOffline] = useState(false)

  const loadConfig = useCallback(() => {
    getConfig()
      .then((status) => {
        setConfig(status)
        setOffline(false)
      })
      .catch(() => setOffline(true))
  }, [])

  useEffect(() => {
    loadConfig()
  }, [loadConfig])

  function handleSetupDone() {
    loadConfig()
    navigate('/')
  }

  if (offline) {
    return (
      <main>
        <h1>Bewerbungs-Manager</h1>
        <p role="alert">Das Backend ist nicht erreichbar.</p>
        <button type="button" onClick={loadConfig}>
          Erneut versuchen
        </button>
      </main>
    )
  }

  if (config === null) {
    return (
      <main>
        <p>Wird geladen</p>
      </main>
    )
  }

  if (!config.configured) {
    return (
      <main>
        <SetupPage current={config} onDone={handleSetupDone} />
      </main>
    )
  }

  return (
    <div className="layout">
      <Sidebar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Routes>
          <Route path="/" element={<JobsPage key={location.key} />} />
          <Route path="/statistik" element={<StatisticsPage theme={theme} />} />
          <Route path="/stellensuche" element={<JobSearchPage />} />
          <Route
            path="/empfehlungen"
            element={<RecommendationsPage onFolderSaved={loadConfig} />}
          />
          <Route path="/ats" element={<AtsPage />} />
          <Route
            path="/einstellungen"
            element={
              <SettingsPage
                config={config}
                onSetupDone={handleSetupDone}
                onFolderSaved={loadConfig}
              />
            }
          />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <div className="app-shell">
      {desktop && <TitleBar />}
      <AppContent />
    </div>
  )
}

export default App
