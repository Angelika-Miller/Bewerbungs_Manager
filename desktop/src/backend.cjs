const { app } = require('electron')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const net = require('node:net')
const path = require('node:path')
const { APP_ROOT } = require('./constants.cjs')

const STARTUP_TIMEOUT_MS = 180000
const HEALTH_POLL_MS = 250
const LOG_TAIL_CHARS = 4000
const LOG_FLUSH_TIMEOUT_MS = 1500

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
  const args = ['--port', String(port)]
  if (app.isPackaged) {
    return {
      command: path.join(
        process.resourcesPath,
        'backend',
        'bewerbungs-manager-backend.exe',
      ),
      args,
      env: process.env,
    }
  }
  const backendDir = path.join(APP_ROOT, '..', 'backend')
  const python =
    process.platform === 'win32'
      ? path.join(backendDir, '.venv', 'Scripts', 'python.exe')
      : path.join(backendDir, '.venv', 'bin', 'python')
  return {
    command: python,
    args: [path.join(backendDir, 'run.py'), ...args],
    cwd: backendDir,
    env: {
      ...process.env,
      BM_FRONTEND_DIR: path.join(APP_ROOT, '..', 'frontend', 'dist'),
    },
  }
}

function logPath() {
  return path.join(app.getPath('logs'), 'backend.log')
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

class Backend {
  constructor({ onCrash }) {
    this.onCrash = onCrash
    this.child = null
    this.logDone = Promise.resolve()
  }

  get logPath() {
    return logPath()
  }

  async start() {
    this.stop()
    const port = await findFreePort()
    const child = this.spawn(port)
    this.child = child
    const url = `http://127.0.0.1:${port}`
    await this.waitUntilHealthy(url, child)
    child.on('exit', (code) => {
      if (this.child === child) {
        this.child = null
        this.onCrash(code)
      }
    })
    return url
  }

  stop() {
    if (this.child) {
      const child = this.child
      this.child = null
      child.removeAllListeners('exit')
      child.kill()
    }
  }

  async readLogTail() {
    await Promise.race([this.logDone, delay(LOG_FLUSH_TIMEOUT_MS)])
    try {
      return fs.readFileSync(logPath(), 'utf-8').slice(-LOG_TAIL_CHARS).trim()
    } catch {
      return ''
    }
  }

  spawn(port) {
    const { command, args, cwd, env } = backendCommand(port)
    fs.mkdirSync(path.dirname(logPath()), { recursive: true })
    const log = fs.createWriteStream(logPath(), { flags: 'w' })
    this.logDone = new Promise((resolve) => log.on('close', resolve))
    log.write(`${new Date().toISOString()} Start: ${command}\n`)
    const child = spawn(command, args, { cwd, env, windowsHide: true })
    child.stdout.pipe(log, { end: false })
    child.stderr.pipe(log, { end: false })
    child.on('error', (error) => log.write(`Fehler: ${error.message}\n`))
    child.on('close', (code) => log.end(`Beendet mit Code ${code}\n`))
    return child
  }

  waitUntilHealthy(url, child) {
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
}

module.exports = { Backend }
