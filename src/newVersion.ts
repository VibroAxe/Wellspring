// A page left open through an update may meet a record it is too old to read.
// Reloading asks the network for the newest version (pwa/serviceWorker.js).

const CHECKED_KEY = 'wellspring-checked-for-new-version'

/** Whether this tab has already reloaded without it helping. */
export function hasCheckedForNewVersion(): boolean {
  try {
    return sessionStorage.getItem(CHECKED_KEY) !== null
  } catch {
    return true // It could not be remembered, so the page would never settle.
  }
}

export function checkForNewVersion() {
  sessionStorage.setItem(CHECKED_KEY, 'yes')
  reloadPage.now()
}

/** So that the next failure, perhaps weeks later, checks again. */
export function forgetCheck() {
  try {
    sessionStorage.removeItem(CHECKED_KEY)
  } catch {
    // Then nothing was remembered.
  }
}

/** An object so that the tests can replace it; jsdom cannot reload. */
export const reloadPage = { now: () => window.location.reload() }
