import type { Theme } from '../hooks/useTheme'

export interface DesktopApi {
  chooseFolder: () => Promise<string | null>
  openPath: (target: string) => Promise<string>
  setTheme: (theme: Theme) => void
  getTheme: () => Theme | null
}

declare global {
  interface Window {
    desktop?: DesktopApi
  }
}

export const desktop: DesktopApi | undefined = window.desktop
