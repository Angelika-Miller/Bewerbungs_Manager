import { useState } from 'react'
import { NavLink } from 'react-router'
import logo from '../assets/logo.png'
import { desktop } from '../lib/desktop'
import Icon from './Icon'
import { ICONS } from '../lib/icons'
import type { Theme } from '../hooks/useTheme'

const LINKS = [
  { to: '/', label: 'Bewerbungen', icon: ICONS.applications },
  { to: '/stellensuche', label: 'Stellensuche', icon: ICONS.jobSearch },
  {
    to: '/empfehlungen',
    label: 'Empfehlung von Claude',
    icon: ICONS.sparkle,
  },
  { to: '/statistik', label: 'Statistik', icon: ICONS.statistics },
  { to: '/ats', label: 'ATS-Prüfung', icon: ICONS.ats },
  { to: '/einstellungen', label: 'Einstellungen', icon: ICONS.settings },
]

interface SidebarProps {
  theme: Theme
  onToggleTheme: () => void
}

function Sidebar({ theme, onToggleTheme }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const themeLabel = theme === 'dark' ? 'Dunkles Design' : 'Helles Design'
  const otherThemeLabel = theme === 'dark' ? 'Helles Design' : 'Dunkles Design'

  return (
    <nav className={collapsed ? 'sidebar collapsed' : 'sidebar'}>
      {!desktop && (
        <div className="sidebar-brand">
          <img src={logo} alt="" />
          {!collapsed && (
            <span className="sidebar-label">Bewerbungs-Manager</span>
          )}
        </div>
      )}
      <button
        type="button"
        className="sidebar-toggle"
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
          <Icon src={link.icon} />
          {!collapsed && <span className="sidebar-label">{link.label}</span>}
        </NavLink>
      ))}

      <NavLink
        to="/handbuch"
        className="sidebar-link sidebar-handbook"
        aria-label="Handbuch"
        title="Handbuch"
      >
        <Icon src={ICONS.book} />
        {!collapsed && <span className="sidebar-label">Handbuch</span>}
      </NavLink>

      <button
        type="button"
        className="sidebar-theme"
        onClick={onToggleTheme}
        aria-label={`${themeLabel}, wechseln zu ${otherThemeLabel}`}
        title={`Wechseln zu ${otherThemeLabel}`}
      >
        <Icon src={theme === 'dark' ? ICONS.moon : ICONS.sun} />
        {!collapsed && <span className="sidebar-label">{themeLabel}</span>}
      </button>
    </nav>
  )
}

export default Sidebar
