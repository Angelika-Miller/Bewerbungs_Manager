import { Route, Routes } from 'react-router'
import AtsPage from './AtsPage'
import JobsPage from './JobsPage'
import Sidebar from './Sidebar'
import StatisticsPage from './StatisticsPage'
import { useTheme } from './useTheme'

function App() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="layout">
      <Sidebar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Routes>
          <Route path="/" element={<JobsPage />} />
          <Route path="/statistik" element={<StatisticsPage />} />
          <Route path="/ats" element={<AtsPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
