import type { Status } from './types'
import type { Theme } from './useTheme'

export interface ChartTheme {
  surface: string
  text: string
  muted: string
  grid: string
  cursor: string
  bars: Record<Status, string>
}

export const CHART_THEMES: Record<Theme, ChartTheme> = {
  light: {
    surface: '#ffffff',
    text: '#1b2b24',
    muted: '#4a5e55',
    grid: '#d9ece3',
    cursor: '#eef8f3',
    bars: {
      open: '#6b7280',
      applied: '#15803d',
      interview: '#1d4ed8',
      rejected: '#b91c1c',
    },
  },
  dark: {
    surface: '#18261f',
    text: '#e3f5ec',
    muted: '#a9c2b6',
    grid: '#2c4237',
    cursor: '#22352b',
    bars: {
      open: '#9ca3af',
      applied: '#4ade80',
      interview: '#60a5fa',
      rejected: '#f87171',
    },
  },
}
