const { app } = require('electron')
const fs = require('node:fs')
const path = require('node:path')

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

function isTheme(value) {
  return value === 'light' || value === 'dark'
}

function savedTheme() {
  const { theme } = readSettings()
  return isTheme(theme) ? theme : null
}

function saveTheme(theme) {
  if (isTheme(theme)) {
    writeSettings({ theme })
  }
}

module.exports = { isTheme, savedTheme, saveTheme }
