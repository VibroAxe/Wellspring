import { Tracker } from './Tracker'
import { useView } from './useView'

export function App() {
  const view = useView()
  return view === 'explainer' ? <Explainer /> : <Tracker />
}

function Explainer() {
  return (
    <main>
      <h1>Sorcerous Wellspring</h1>
      <p>The explainer for this homebrew feat will appear here.</p>
      <a href="#/">Open the tracker</a>
    </main>
  )
}
