import type { Status } from '../../api/types'
import type { Theme } from '../../lib/theme'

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
      no_response: '#ca8a04',
      rejected: '#b91c1c',
      closed: '#7c3aed',
    },
  },
  dark: {
    surface: '#262a29',
    text: '#e8efec',
    muted: '#a7b3ae',
    grid: '#3a413e',
    cursor: '#2d3b35',
    bars: {
      open: '#9ca3af',
      applied: '#4ade80',
      interview: '#60a5fa',
      no_response: '#facc15',
      rejected: '#f87171',
      closed: '#a78bfa',
    },
  },
}
