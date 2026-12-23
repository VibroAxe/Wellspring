// How the app looks, which is a setting of this browser and not of a character.

export const APPEARANCES = {
  device: 'Same as device',
  light: 'Light',
  dark: 'Dark',
}

export const THEMES = {
  upwelling: 'Upwelling',
  parchment: 'Parchment',
}

export interface Look {
  theme: keyof typeof THEMES
  appearance: keyof typeof APPEARANCES
}

// index.html reads this too, so that the page opens in the right colours.
export const LOOK_KEY = 'wellspring-look'

const DEFAULT_LOOK: Look = { theme: 'upwelling', appearance: 'device' }

/** The saved look, with the default for anything missing or unknown. */
export function loadLook(): Look {
  try {
    const saved = JSON.parse(localStorage.getItem(LOOK_KEY) ?? '{}') as Look
    return {
      theme: Object.hasOwn(THEMES, saved.theme)
        ? saved.theme
        : DEFAULT_LOOK.theme,
      appearance: Object.hasOwn(APPEARANCES, saved.appearance)
        ? saved.appearance
        : DEFAULT_LOOK.appearance,
    }
  } catch {
    return DEFAULT_LOOK
  }
}

export function saveLook(look: Look) {
  try {
    localStorage.setItem(LOOK_KEY, JSON.stringify(look))
  } catch {
    // It still applies until the page closes.
  }
}

/** Shows a look. The colours are in styles.css. */
export function applyLook(look: Look) {
  Object.assign(document.documentElement.dataset, look)
  matchBrowserToStrip()
}

/** Gives the browser's own bar the strip's colour, whatever set it. */
export function matchBrowserToStrip() {
  const probe = document.createElement('i')
  probe.style.color = 'var(--surface)'
  document.body.append(probe)
  const { color } = getComputedStyle(probe)
  probe.remove()
  for (const meta of document.querySelectorAll<HTMLMetaElement>(
    'meta[name="theme-color"]',
  )) {
    meta.content = color
  }
}
