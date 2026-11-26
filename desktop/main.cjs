const { app, BrowserWindow, Menu, dialog, shell } = require('electron')
const { spawn } = require('node:child_process')
const net = require('node:net')
const path = require('node:path')

const DEV_URL = 'http://localhost:5173'
const STARTUP_TIMEOUT_MS = 20000

let backend = null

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
  const window = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: 'Bewerbungs-Manager',
    webPreferences: {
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
