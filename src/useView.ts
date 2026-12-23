import { useSyncExternalStore } from 'react'

export type View = 'tracker' | 'explainer'

// GitHub Pages cannot rewrite paths, so the view lives in the hash (ADR 0007).
export const EXPLAINER_HASH = '#/explainer'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function currentView(): View {
  return window.location.hash === EXPLAINER_HASH ? 'explainer' : 'tracker'
}

export function useView(): View {
  return useSyncExternalStore(subscribe, currentView)
}
