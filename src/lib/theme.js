import { useCallback, useEffect, useState } from 'react'

// The browser-chrome colour is read back off the document rather than
// written down here. It used to be a pair of hex literals copied from the
// two inks, with a comment claiming there was no second copy to fall
// behind — and it had: a palette change left the address bar on the old
// charcoal. Asking for the computed --c-ink cannot drift, because it is
// the same value the page is painted with.
const chrome = () => {
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--c-ink').trim()
  return ink ? `rgb(${ink})` : null
}

/**
 * Read-only view of the current theme, for components that need to render
 * differently in each but must not own the toggle. Watching the attribute
 * rather than calling useTheme keeps a single source of truth: a second
 * useTheme would spin up its own state and drift out of sync with the navbar's.
 */
export function useThemeName() {
  const [name, setName] = useState(() => document.documentElement.dataset.theme || 'dark')
  useEffect(() => {
    const root = document.documentElement
    const read = () => setName(root.dataset.theme || 'dark')
    read()
    const mo = new MutationObserver(read)
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])
  return name
}

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.style.colorScheme = theme
    // after the attribute above, so the custom property has already resolved
    // to the incoming theme's ink
    const ink = chrome()
    if (ink) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', ink)
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* private mode */
    }
  }, [theme])

  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])

  return [theme, toggle]
}
