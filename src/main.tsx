import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { matchBrowserToStrip } from './look'
import './styles.css'

// index.html has already applied the saved look to the page itself.
matchBrowserToStrip()
matchMedia('(prefers-color-scheme: dark)').addEventListener(
  'change',
  matchBrowserToStrip,
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Only a build has a service worker. Without one the app still works online.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' })
    .catch((error: unknown) => console.warn('No offline copy:', error))
}
