import { useEffect } from 'react'
import { Explainer } from './Explainer'
import { Home } from './Home'
import { useView, type View } from './useView'

const TITLES: Record<View, string> = {
  tracker: 'Wellspring',
  explainer: 'Sorcerous Wellspring',
}

export function App() {
  const view = useView()

  // A change of hash is not a new page, so do what a new page would.
  useEffect(() => {
    document.title = TITLES[view]
    document.documentElement.scrollTop = 0
  }, [view])

  return view === 'explainer' ? <Explainer /> : <Home />
}
