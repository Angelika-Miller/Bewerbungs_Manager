import { useEffect, useState } from 'react'
import { desktop } from '../lib/desktop'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

function readSavedTheme(): Theme | null {
  const fromDesktop = desktop?.getTheme()
  if (fromDesktop === 'light' || fromDesktop === 'dark') {
    return fromDesktop
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null
  }
}

function storeTheme(theme: Theme): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
    return true
  } catch {
    return false
  }
}

function getInitialTheme(): Theme {
  const saved = readSavedTheme()
  if (saved) {
    return saved
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    storeTheme(theme)
    desktop?.setTheme(theme)
  }, [theme])

  function toggleTheme() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }

  return { theme, toggleTheme }
}
