const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require('electron')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const net = require('node:net')
const path = require('node:path')

const DEV_URL = 'http://localhost:5173'
const STARTUP_TIMEOUT_MS = 180000
const HEALTH_POLL_MS = 250
const LOG_TAIL_CHARS = 4000
const LOG_FLUSH_TIMEOUT_MS = 1500
const SPLASH_WIDTH = 540
const SPLASH_MIN_HEIGHT = 200
const SPLASH_MAX_HEIGHT = 720
const TITLE_BAR_HEIGHT = 40
const TITLE_BAR_COLORS = {
  light: { color: '#e3f8ee', symbolColor: '#1b2b24' },
  dark: { color: '#1c1f1e', symbolColor: '#e8efec' },
}
const WINDOW_BACKGROUND = { light: '#f4fbf8', dark: '#1c1f1e' }
const OPENABLE_EXTENSIONS = new Set(['.pdf', '.docx', '.doc'])

let backend = null
let backendLogDone = Promise.resolve()
let mainWindow = null
let splashWindow = null
let splashState = { phase: 'loading' }
let launchCount = 0

function settingsPath() {
  return path.join(app.getPath('userData'), 'settings.json')
}

function readSettings() {
  try {
    return JSON.parse(fs.readFileSync(settingsPath(), 'utf-8'))
  } catch {
    return {}
  }
}

function writeSettings(changes) {
  const settings = { ...readSettings(), ...changes }
  fs.mkdirSync(path.dirname(settingsPath()), { recursive: true })
  fs.writeFileSync(settingsPath(), JSON.stringify(settings, null, 2), 'utf-8')
}

function savedTheme() {
  const { theme } = readSettings()
  return theme === 'dark' || theme === 'light' ? theme : null
}

function findFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })
}

function backendCommand(port) {
  if (app.isPackaged) {
    const exe = path.join(
      process.resourcesPath,
      'backend',
      'bewerbungs-manager-backend.exe',
    )
    return { command: exe, args: ['--port', String(port)], env: process.env }
  }
  const backendDir = path.join(__dirname, '..', 'backend')
  return {
    command:
      process.platform === 'win32'
        ? path.join(backendDir, '.venv', 'Scripts', 'python.exe')
        : path.join(backendDir, '.venv', 'bin', 'python'),
    args: [path.join(backendDir, 'run.py'), '--port', String(port)],
    cwd: backendDir,
    env: {
      ...process.env,
      BM_FRONTEND_DIR: path.join(__dirname, '..', 'frontend', 'dist'),
    },
  }
}

function logPath() {
  return path.join(app.getPath('logs'), 'backend.log')
}

async function readLogTail() {
  await Promise.race([
    backendLogDone,
    new Promise((resolve) => setTimeout(resolve, LOG_FLUSH_TIMEOUT_MS)),
  ])
  try {
    return fs.readFileSync(logPath(), 'utf-8').slice(-LOG_TAIL_CHARS).trim()
  } catch {
    return ''
  }
}

function spawnBackend(port) {
  const { command, args, cwd, env } = backendCommand(port)
  fs.mkdirSync(path.dirname(logPath()), { recursive: true })
  const log = fs.createWriteStream(logPath(), { flags: 'w' })
  backendLogDone = new Promise((resolve) => log.on('close', resolve))
  log.write(`${new Date().toISOString()} Start: ${command}\n`)
  const child = spawn(command, args, { cwd, env, windowsHide: true })
  child.stdout.pipe(log, { end: false })
  child.stderr.pipe(log, { end: false })
  child.on('error', (error) => log.write(`Fehler: ${error.message}\n`))
  child.on('close', (code) => log.end(`Beendet mit Code ${code}\n`))
  return child
}

function waitForBackend(url, child) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + STARTUP_TIMEOUT_MS
    let settled = false

    const fail = (message) => {
      if (!settled) {
        settled = true
        reject(new Error(message))
      }
    }

    child.once('exit', (code) =>
      fail(`Das Backend wurde beim Start beendet (Code ${code}).`),
    )
    child.once('error', (error) =>
      fail(`Das Backend konnte nicht gestartet werden: ${error.message}`),
    )

    const poll = async () => {
      if (child.killed) {
        fail('Der Startversuch wurde abgebrochen.')
        return
      }
      const healthy = await fetch(`${url}/health`)
        .then((response) => response.ok)
        .catch(() => false)
      if (settled) {
        return
      }
      if (healthy) {
        settled = true
        resolve()
      } else if (Date.now() > deadline) {
        fail(
          `Das Backend ist nach ${STARTUP_TIMEOUT_MS / 60000} Minuten nicht gestartet.`,
        )
      } else {
        setTimeout(poll, HEALTH_POLL_MS)
      }
    }
    poll()
  })
}

function stopBackend() {
  if (backend) {
    const child = backend
    backend = null
    child.removeAllListeners('exit')
    child.kill()
  }
}

async function handleBackendCrash(code) {
  showSplash({
    phase: 'error',
    message: `Das Backend wurde unerwartet beendet (Code ${code}).`,
    log: await readLogTail(),
  })
  mainWindow?.close()
}

async function startBackend() {
  stopBackend()
  const port = await findFreePort()
  const child = spawnBackend(port)
  backend = child
  const url = `http://127.0.0.1:${port}`
  await waitForBackend(url, child)
  child.on('exit', (code) => {
    if (backend === child) {
      backend = null
      handleBackendCrash(code)
    }
  })
  return url
}

function sendSplashState() {
  splashWindow?.webContents.send('splash:state', splashState)
}

function showSplash(state) {
  splashState = state
  if (splashWindow) {
    sendSplashState()
    splashWindow.show()
    return
  }
  const theme = savedTheme() ?? 'light'
  splashWindow = new BrowserWindow({
    width: SPLASH_WIDTH,
    height: SPLASH_MIN_HEIGHT,
    useContentSize: true,
    resizable: false,
    maximizable: false,
    frame: false,
    show: false,
    title: 'Bewerbungs-Manager',
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: WINDOW_BACKGROUND[theme],
    webPreferences: {
      preload: path.join(__dirname, 'splash-preload.cjs'),
      contextIsolation: true,
      sandbox: true,
    },
  })
  splashWindow.webContents.on('did-finish-load', sendSplashState)
  splashWindow.once('ready-to-show', () => splashWindow?.show())
  splashWindow.on('closed', () => {
    splashWindow = null
  })
  splashWindow.loadFile(path.join(__dirname, 'splash', 'index.html'), {
    query: { theme },
  })
}

async function launch() {
  const attempt = ++launchCount
  showSplash({ phase: 'loading' })
  try {
    const url = await startBackend()
    if (attempt === launchCount) {
      createWindow(url)
    }
  } catch (error) {
    if (attempt !== launchCount) {
      return
    }
    stopBackend()
    showSplash({
      phase: 'error',
      message: String(error.message ?? error),
      log: await readLogTail(),
    })
  }
}

function createWindow(url) {
  const theme = savedTheme() ?? 'light'
  const window = new BrowserWindow({
    show: false,
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: 'Bewerbungs-Manager',
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: WINDOW_BACKGROUND[theme],
    titleBarStyle: 'hidden',
    titleBarOverlay: { ...TITLE_BAR_COLORS[theme], height: TITLE_BAR_HEIGHT },
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
    },
  })

  window.webContents.setWindowOpenHandler(({ url: target }) => {
    if (target.startsWith('https://') || target.startsWith('http://')) {
      shell.openExternal(target)
    }
    return { action: 'deny' }
  })

  window.once('ready-to-show', () => {
    window.show()
    splashWindow?.close()
  })
  window.on('closed', () => {
    if (mainWindow === window) {
      mainWindow = null
    }
  })
  mainWindow = window
  window.loadURL(url)
}

function registerIpc() {
  ipcMain.handle('choose-folder', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(window, {
      title: 'Ordner für Claude-Empfehlungen wählen',
      properties: ['openDirectory', 'createDirectory'],
    })
    return result.canceled ? null : result.filePaths[0]
  })

  ipcMain.handle('open-path', async (_event, target) => {
    if (typeof target !== 'string' || !path.isAbsolute(target)) {
      return 'Ungültiger Pfad'
    }
    const stat = await fs.promises.stat(target).catch(() => null)
    if (!stat) {
      return 'Datei oder Ordner nicht gefunden'
    }
    const extension = path.extname(target).toLowerCase()
    if (!stat.isDirectory() && !OPENABLE_EXTENSIONS.has(extension)) {
      return 'Dieser Dateityp wird nicht geöffnet'
    }
    return shell.openPath(target)
  })

  ipcMain.on('splash:retry', () => launch())
  ipcMain.on('splash:quit', () => app.quit())
  ipcMain.on('splash:fit', (event, height) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    if (window && Number.isFinite(height)) {
      const fitted = Math.min(
        Math.max(Math.ceil(height), SPLASH_MIN_HEIGHT),
        SPLASH_MAX_HEIGHT,
      )
      window.setContentSize(SPLASH_WIDTH, fitted)
    }
  })
  ipcMain.handle('splash:open-log', () => shell.openPath(logPath()))

  ipcMain.on('get-theme', (event) => {
    event.returnValue = savedTheme()
  })

  ipcMain.on('set-theme', (event, theme) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const colors = TITLE_BAR_COLORS[theme]
    if (colors) {
      writeSettings({ theme })
    }
    if (window && colors && typeof window.setTitleBarOverlay === 'function') {
      window.setTitleBarOverlay({ ...colors, height: TITLE_BAR_HEIGHT })
    }
  })
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    const window = mainWindow ?? splashWindow
    if (window) {
      if (window.isMinimized()) {
        window.restore()
      }
      window.focus()
    }
  })

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null)
    registerIpc()
    if (process.argv.includes('--dev')) {
      createWindow(DEV_URL)
    } else {
      await launch()
    }
  })

  app.on('window-all-closed', () => app.quit())

  app.on('will-quit', stopBackend)
}
