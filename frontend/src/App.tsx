import { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import { getConfig } from './api/client'
import { desktop } from './lib/desktop'
import TitleBar from './components/TitleBar'
import AtsPage from './pages/AtsPage'
import HandbookPage from './pages/HandbookPage'
import JobSearchPage from './pages/JobSearchPage'
import JobsPage from './pages/JobsPage'
import RecommendationsPage from './pages/RecommendationsPage'
import SettingsPage from './pages/SettingsPage'
import SetupPage from './pages/SetupPage'
import Sidebar from './components/Sidebar'
import StatisticsPage from './pages/StatisticsPage'
import type { ConfigStatus } from './api/types'
import { useTheme } from './hooks/useTheme'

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
          <Route path="/handbuch" element={<HandbookPage />} />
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
