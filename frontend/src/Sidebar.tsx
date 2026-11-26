import { useState } from 'react'
import { NavLink } from 'react-router'
import type { Theme } from './useTheme'

const LINKS = [
  { to: '/', label: 'Bewerbungen', icon: '📋' },
  { to: '/stellensuche', label: 'Stellensuche', icon: '🌐' },
  { to: '/statistik', label: 'Statistik', icon: '📊' },
  { to: '/ats', label: 'ATS-Prüfung', icon: '🔍' },
  { to: '/einstellungen', label: 'Einstellungen', icon: '⚙️' },
]

interface SidebarProps {
  theme: Theme
  onToggleTheme: () => void
}

function Sidebar({ theme, onToggleTheme }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const themeLabel = theme === 'light' ? 'Dunkles Design' : 'Helles Design'

  return (
    <nav className={collapsed ? 'sidebar collapsed' : 'sidebar'}>
      <button
        type="button"
        onClick={() => setCollapsed((current) => !current)}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Menü ausklappen' : 'Menü einklappen'}
      >
        <span aria-hidden="true">☰</span>
      </button>

      {LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end
          className="sidebar-link"
          aria-label={link.label}
          title={link.label}
        >
          <span aria-hidden="true">{link.icon}</span>
          {!collapsed && <span>{link.label}</span>}
        </NavLink>
      ))}

      <button
        type="button"
        className="sidebar-theme"
        onClick={onToggleTheme}
        aria-label={themeLabel}
        title={themeLabel}
      >
        <span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
        {!collapsed && <span>{themeLabel}</span>}
      </button>
    </nav>
  )
}

export default Sidebar
