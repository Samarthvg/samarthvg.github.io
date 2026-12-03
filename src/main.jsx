import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

/**
 * Take the boot cover down.
 *
 * The cover exists because the first second of this page used to be a blank
 * background, then text fading in behind a webfont swap. It is only worth
 * keeping while that is true, so it comes off on real signals rather than a
 * timer: the app has rendered, and the fonts have resolved so nothing will
 * reflow under it.
 *
 * Both bounds matter more than the signals do. The ceiling means a slow or
 * blocked font server costs a visitor nothing — they get the page in a
 * fallback face instead of a loading screen. The floor means a warm cache
 * does not flash the thing for sixty milliseconds, which reads as a glitch
 * rather than as loading.
 */
const FLOOR = 400
const CEILING = 2200

const reveal = () => {
  if (document.documentElement.classList.contains('booted')) return
  document.documentElement.classList.add('booted')
  const boot = document.getElementById('boot')
  // after the fade in CSS, so it does not sit in the tree as a dead layer
  boot?.addEventListener('transitionend', () => boot.remove(), { once: true })
  setTimeout(() => boot?.remove(), 1200)
}

const started = performance.now()
const revealWhenDue = () => {
  const waited = performance.now() - started
  setTimeout(reveal, Math.max(0, FLOOR - waited))
}

// paint the first frame of the real page before measuring readiness, so the
// cover is never removed in the same frame the app first renders
requestAnimationFrame(() => {
  const fonts = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve()
  Promise.resolve(fonts).then(revealWhenDue)
})

setTimeout(reveal, CEILING)
