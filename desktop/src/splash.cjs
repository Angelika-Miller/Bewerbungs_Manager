const { BrowserWindow } = require('electron')
const path = require('node:path')
const {
  APP_ROOT,
  APP_TITLE,
  ICON_PATH,
  WINDOW_BACKGROUND,
} = require('./constants.cjs')
const { savedTheme } = require('./settings.cjs')

const SPLASH_WIDTH = 540
const SPLASH_MIN_HEIGHT = 200
const SPLASH_MAX_HEIGHT = 720

let window = null
let state = { phase: 'loading' }

function sendState() {
  window?.webContents.send('splash:state', state)
}

function createSplashWindow() {
  const theme = savedTheme() ?? 'light'
  const splash = new BrowserWindow({
    width: SPLASH_WIDTH,
    height: SPLASH_MIN_HEIGHT,
    useContentSize: true,
    resizable: false,
    maximizable: false,
    frame: false,
    show: false,
    title: APP_TITLE,
    icon: ICON_PATH,
    backgroundColor: WINDOW_BACKGROUND[theme],
    webPreferences: {
      preload: path.join(APP_ROOT, 'splash-preload.cjs'),
      contextIsolation: true,
      sandbox: true,
    },
  })
  splash.webContents.on('did-finish-load', sendState)
  splash.once('ready-to-show', () => splash.show())
  splash.on('closed', () => {
    if (window === splash) {
      window = null
    }
  })
  splash.loadFile(path.join(APP_ROOT, 'splash', 'index.html'), {
    query: { theme },
  })
  return splash
}

function showSplash(nextState) {
  state = nextState
  if (window) {
    sendState()
    window.show()
    return
  }
  window = createSplashWindow()
}

function closeSplash() {
  window?.close()
}

function splashWindow() {
  return window
}

function fitSplash(target, height) {
  if (!Number.isFinite(height)) {
    return
  }
  const fitted = Math.min(
    Math.max(Math.ceil(height), SPLASH_MIN_HEIGHT),
    SPLASH_MAX_HEIGHT,
  )
  target.setContentSize(SPLASH_WIDTH, fitted)
}

module.exports = { closeSplash, fitSplash, showSplash, splashWindow }
