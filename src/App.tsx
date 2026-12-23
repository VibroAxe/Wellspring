import { Explainer } from './Explainer'
import { Home } from './Home'
import { useView } from './useView'

export function App() {
  const view = useView()
  return view === 'explainer' ? <Explainer /> : <Home />
}
