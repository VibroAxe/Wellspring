import { EXPLAINER_HASH, useView } from './useView'

export function App() {
  const view = useView()
  return view === 'explainer' ? <Explainer /> : <Tracker />
}

function Tracker() {
  return (
    <main>
      <h1>Wellspring</h1>
      <p>The spell point and sorcery point tracker will appear here.</p>
      <a href={EXPLAINER_HASH}>About the Sorcerous Wellspring feat</a>
    </main>
  )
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
