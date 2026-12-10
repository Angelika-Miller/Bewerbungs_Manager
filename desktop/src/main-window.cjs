const { BrowserWindow, shell } = require('electron')
const path = require('node:path')
const {
  APP_ROOT,
  APP_TITLE,
  ICON_PATH,
  TITLE_BAR_COLORS,
  TITLE_BAR_HEIGHT,
  WINDOW_BACKGROUND,
} = require('./constants.cjs')
const { savedTheme } = require('./settings.cjs')

let window = null

function isWebUrl(url) {
  return url.startsWith('https://') || url.startsWith('http://')
}

function createMainWindow(url, { onShown }) {
  const theme = savedTheme() ?? 'light'
  const main = new BrowserWindow({
    show: false,
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: APP_TITLE,
    icon: ICON_PATH,
    backgroundColor: WINDOW_BACKGROUND[theme],
    titleBarStyle: 'hidden',
    titleBarOverlay: { ...TITLE_BAR_COLORS[theme], height: TITLE_BAR_HEIGHT },
    webPreferences: {
      preload: path.join(APP_ROOT, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
    },
  })

  main.webContents.setWindowOpenHandler(({ url: target }) => {
    if (isWebUrl(target)) {
      shell.openExternal(target)
    }
    return { action: 'deny' }
  })
  main.webContents.on('will-navigate', (event, target) => {
    if (!target.startsWith(url)) {
      event.preventDefault()
      if (isWebUrl(target)) {
        shell.openExternal(target)
      }
    }
  })

  main.once('ready-to-show', () => {
    main.show()
    onShown()
  })
  main.on('closed', () => {
    if (window === main) {
      window = null
    }
  })
  window = main
  main.loadURL(url)
}

function mainWindow() {
  return window
}

function applyTitleBarTheme(target, theme) {
  const colors = TITLE_BAR_COLORS[theme]
  if (colors && typeof target.setTitleBarOverlay === 'function') {
    target.setTitleBarOverlay({ ...colors, height: TITLE_BAR_HEIGHT })
  }
}

module.exports = { applyTitleBarTheme, createMainWindow, mainWindow }
