// How the app looks while a character is active. Each has a look of its own.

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

export const DEFAULT_LOOK: Look = { theme: 'upwelling', appearance: 'device' }

/** A saved look, with the default for anything missing or unknown: how a
    character looks is never a reason to refuse to load it. */
export function knownLook(saved: unknown): Look {
  const { theme, appearance } = { ...DEFAULT_LOOK, ...(saved as Look | null) }
  return {
    theme: Object.hasOwn(THEMES, theme) ? theme : DEFAULT_LOOK.theme,
    appearance: Object.hasOwn(APPEARANCES, appearance)
      ? appearance
      : DEFAULT_LOOK.appearance,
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
