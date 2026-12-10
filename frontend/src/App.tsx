import { Route, Routes, useLocation, useNavigate } from 'react-router'
import { getConfig } from './api/client'
import { desktop } from './lib/desktop'
import TitleBar from './components/TitleBar'
import AtsPage from './features/ats/AtsPage'
import HandbookPage from './features/handbook/HandbookPage'
import JobSearchPage from './features/job-search/JobSearchPage'
import JobsPage from './features/jobs/JobsPage'
import RecommendationsPage from './features/recommendations/RecommendationsPage'
import SettingsPage from './features/settings/SettingsPage'
import SetupPage from './features/settings/SetupPage'
import Sidebar from './components/Sidebar'
import StatisticsPage from './features/statistics/StatisticsPage'
import { useAsyncData } from './hooks/useAsyncData'
import { useTheme } from './hooks/useTheme'

function AppContent() {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const {
    data: config,
    error,
    reload: loadConfig,
  } = useAsyncData(getConfig, 'Das Backend ist nicht erreichbar.')

  function handleSetupDone() {
    loadConfig()
    navigate('/')
  }

  if (error) {
    return (
      <main>
        <h1>Bewerbungs-Manager</h1>
        <p role="alert">{error}</p>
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
