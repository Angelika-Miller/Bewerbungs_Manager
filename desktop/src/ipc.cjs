const { BrowserWindow, dialog, ipcMain, shell } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const { applyTitleBarTheme } = require('./main-window.cjs')
const { savedTheme, saveTheme } = require('./settings.cjs')
const { fitSplash } = require('./splash.cjs')

const OPENABLE_EXTENSIONS = new Set(['.pdf', '.docx', '.doc'])

async function openPath(target) {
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
}

function registerIpc({ backend, onRetry, onQuit }) {
  ipcMain.handle('choose-folder', async (event) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(window, {
      title: 'Ordner für Claude-Empfehlungen wählen',
      properties: ['openDirectory', 'createDirectory'],
    })
    return result.canceled ? null : result.filePaths[0]
  })

  ipcMain.handle('open-path', (_event, target) => openPath(target))

  ipcMain.on('get-theme', (event) => {
    event.returnValue = savedTheme()
  })

  ipcMain.on('set-theme', (event, theme) => {
    saveTheme(theme)
    const window = BrowserWindow.fromWebContents(event.sender)
    if (window) {
      applyTitleBarTheme(window, theme)
    }
  })

  ipcMain.on('splash:retry', onRetry)
  ipcMain.on('splash:quit', onQuit)
  ipcMain.on('splash:fit', (event, height) => {
    const window = BrowserWindow.fromWebContents(event.sender)
    if (window) {
      fitSplash(window, height)
    }
  })
  ipcMain.handle('splash:open-log', () => shell.openPath(backend.logPath))
}

module.exports = { registerIpc }
