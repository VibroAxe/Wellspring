import { Explainer } from './Explainer'
import { Tracker } from './Tracker'
import { useView } from './useView'

export function App() {
  const view = useView()
  return view === 'explainer' ? <Explainer /> : <Tracker />
}
