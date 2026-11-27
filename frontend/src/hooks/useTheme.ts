import { useEffect, useState } from 'react'
import { desktop } from '../lib/desktop'
import { isTheme } from '../lib/theme'
import type { Theme } from '../lib/theme'

const STORAGE_KEY = 'theme'

function readSavedTheme(): Theme | null {
  const fromDesktop = desktop?.getTheme()
  if (isTheme(fromDesktop)) {
    return fromDesktop
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isTheme(saved) ? saved : null
  } catch {
    return null
  }
}

function storeTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    return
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
