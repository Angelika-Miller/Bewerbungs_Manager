const path = require('node:path')

const APP_ROOT = path.join(__dirname, '..')

module.exports = {
  APP_ROOT,
  APP_TITLE: 'Bewerbungs-Manager',
  ICON_PATH: path.join(APP_ROOT, 'build', 'icon.png'),
  DEV_URL: 'http://localhost:5173',
  TITLE_BAR_HEIGHT: 40,
  TITLE_BAR_COLORS: {
    light: { color: '#e3f8ee', symbolColor: '#1b2b24' },
    dark: { color: '#1c1f1e', symbolColor: '#e8efec' },
  },
  WINDOW_BACKGROUND: { light: '#f4fbf8', dark: '#1c1f1e' },
}
