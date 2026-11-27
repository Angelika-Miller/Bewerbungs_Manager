const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require('electron')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const net = require('node:net')
const path = require('node:path')

const DEV_URL = 'http://localhost:5173'
const STARTUP_TIMEOUT_MS = 20000
const TITLE_BAR_HEIGHT = 40
const TITLE_BAR_COLORS = {
  light: { color: '#e3f8ee', symbolColor: '#1b2b24' },
  dark: { color: '#1c1f1e', symbolColor: '#e8efec' },
}
const WINDOW_BACKGROUND = { light: '#f4fbf8', dark: '#1c1f1e' }
const OPENABLE_EXTENSIONS = new Set(['.pdf', '.docx', '.doc'])

let backend = null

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

async function waitForBackend(url) {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS
  while (Date.now() < deadline) {
    const healthy = await fetch(`${url}/health`)
      .then((response) => response.ok)
      .catch(() => false)
    if (healthy) {
      return
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error('Das Backend ist nicht rechtzeitig gestartet.')
}

async function startBackend() {
  const port = await findFreePort()
  const { command, args, cwd, env } = backendCommand(port)
  backend = spawn(command, args, { cwd, env, windowsHide: true })
  backend.on('exit', (code) => {
    backend = null
    if (code !== 0 && code !== null) {
      dialog.showErrorBox(
        'Bewerbungs-Manager',
        `Das Backend wurde unerwartet beendet (Code ${code}).`,
      )
      app.quit()
    }
  })
  const url = `http://127.0.0.1:${port}`
  await waitForBackend(url)
  return url
}

function createWindow(url) {
  const theme = savedTheme() ?? 'light'
  const window = new BrowserWindow({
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
    const [window] = BrowserWindow.getAllWindows()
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
    try {
      const url = process.argv.includes('--dev')
        ? DEV_URL
        : await startBackend()
      createWindow(url)
    } catch (error) {
      dialog.showErrorBox('Bewerbungs-Manager', String(error.message ?? error))
      app.quit()
    }
  })

  app.on('window-all-closed', () => app.quit())

  app.on('will-quit', () => {
    if (backend) {
      backend.removeAllListeners('exit')
      backend.kill()
    }
  })
}
