const SLOW_START_HINT_SECONDS = 15

const theme = new URLSearchParams(window.location.search).get('theme')
if (theme === 'dark' || theme === 'light') {
  document.documentElement.dataset.theme = theme
}

const loadingView = document.getElementById('loading')
const errorView = document.getElementById('error')
const statusText = document.getElementById('status')
const slowHint = document.getElementById('slow-hint')
const errorMessage = document.getElementById('error-message')
const detailsToggle = document.getElementById('details-toggle')
const details = document.getElementById('details')
const log = document.getElementById('log')

let timer = null

new ResizeObserver(() => {
  window.splash.fit(document.querySelector('.card').offsetHeight)
}).observe(document.querySelector('.card'))

function stopTimer() {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
}

function showLoading() {
  stopTimer()
  const started = Date.now()
  errorView.hidden = true
  loadingView.hidden = false
  slowHint.hidden = true
  statusText.textContent = 'Backend wird gestartet'
  timer = setInterval(() => {
    const seconds = Math.floor((Date.now() - started) / 1000)
    statusText.textContent = `Backend wird gestartet · ${seconds} s`
    slowHint.hidden = seconds < SLOW_START_HINT_SECONDS
  }, 1000)
}

function setDetailsOpen(open) {
  details.hidden = !open
  detailsToggle.setAttribute('aria-expanded', String(open))
  detailsToggle.textContent = open ? 'Details ausblenden' : 'Details'
}

function showError(message, logText) {
  stopTimer()
  loadingView.hidden = true
  errorView.hidden = false
  errorMessage.textContent = message
  log.textContent = logText
  log.hidden = !logText
  setDetailsOpen(false)
}

window.splash.onState((state) => {
  if (state.phase === 'error') {
    showError(state.message, state.log)
  } else {
    showLoading()
  }
})

document.getElementById('retry').addEventListener('click', () => {
  window.splash.retry()
})

detailsToggle.addEventListener('click', () => {
  setDetailsOpen(details.hidden)
})

document.getElementById('open-log').addEventListener('click', () => {
  window.splash.openLog()
})

document.getElementById('close').addEventListener('click', () => {
  window.splash.quit()
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    window.splash.quit()
  }
})
