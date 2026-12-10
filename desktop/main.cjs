const { app, Menu } = require('electron')
const { Backend } = require('./src/backend.cjs')
const { DEV_URL } = require('./src/constants.cjs')
const { registerIpc } = require('./src/ipc.cjs')
const { createMainWindow, mainWindow } = require('./src/main-window.cjs')
const { closeSplash, showSplash, splashWindow } = require('./src/splash.cjs')

let launchCount = 0

const backend = new Backend({
  onCrash: async (code) => {
    showSplash({
      phase: 'error',
      message: `Das Backend wurde unerwartet beendet (Code ${code}).`,
      log: await backend.readLogTail(),
    })
    mainWindow()?.close()
  },
})

async function launch() {
  const attempt = ++launchCount
  showSplash({ phase: 'loading' })
  try {
    const url = await backend.start()
    if (attempt === launchCount) {
      createMainWindow(url, { onShown: closeSplash })
    }
  } catch (error) {
    if (attempt !== launchCount) {
      return
    }
    backend.stop()
    showSplash({
      phase: 'error',
      message: String(error.message ?? error),
      log: await backend.readLogTail(),
    })
  }
}

function focusExistingWindow() {
  const window = mainWindow() ?? splashWindow()
  if (!window) {
    return
  }
  if (window.isMinimized()) {
    window.restore()
  }
  window.focus()
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', focusExistingWindow)

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null)
    registerIpc({ backend, onRetry: launch, onQuit: () => app.quit() })
    if (process.argv.includes('--dev')) {
      createMainWindow(DEV_URL, { onShown: () => {} })
    } else {
      await launch()
    }
  })

  app.on('window-all-closed', () => app.quit())

  app.on('will-quit', () => backend.stop())
}
