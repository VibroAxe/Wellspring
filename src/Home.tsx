import { useEffect, useState } from 'react'
import { CharacterForm } from './characters/CharacterForm'
import { CharacterList } from './characters/CharacterList'
import {
  activeCharacter,
  addCharacter,
  makeActive,
  removeCharacter,
  type Roster,
  updateCharacter,
} from './characters/roster'
import { load, RECORD_KEY, save } from './characters/storage'
import { UnreadableCharacters } from './characters/UnreadableCharacters'
import { Tracker } from './Tracker'
import { EXPLAINER_HASH } from './useView'

/** The default view: loads the saved characters and saves every change. */
export function Home() {
  const [loaded, setLoaded] = useState(load)
  const [saveFailed, setSaveFailed] = useState(false)

  // Another tab may save too; without this, the older tab would overwrite it.
  useEffect(() => {
    const reload = (event: StorageEvent) => {
      if (event.key === RECORD_KEY || event.key === null) setLoaded(load())
    }
    window.addEventListener('storage', reload)
    return () => window.removeEventListener('storage', reload)
  }, [])

  function change(roster: Roster) {
    setLoaded({ ok: true, roster })
    setSaveFailed(!save(roster))
  }

  return (
    <main>
      <h1>Wellspring</h1>
      {saveFailed && (
        <p role="alert">
          Your last change could not be saved in this browser. It will be lost
          when you close this page.
        </p>
      )}
      {loaded.ok ? (
        <Characters roster={loaded.roster} onChange={change} />
      ) : (
        <UnreadableCharacters onReload={() => setLoaded(load())} />
      )}
      <p>
        <a href={EXPLAINER_HASH}>About the Sorcerous Wellspring feat</a>
      </p>
    </main>
  )
}

function Characters({
  roster,
  onChange,
}: {
  roster: Roster
  onChange: (roster: Roster) => void
}) {
  const [form, setForm] = useState<'new' | number | null>(null)
  const active = activeCharacter(roster)
  const close = () => setForm(null)

  if (!active || form === 'new') {
    return (
      <CharacterForm
        onSave={(details) => {
          onChange(addCharacter(roster, details))
          close()
        }}
        onCancel={active && close}
      />
    )
  }

  const editing = roster.characters.find(({ id }) => id === form)
  if (editing) {
    return (
      <CharacterForm
        character={editing}
        onSave={(details) => {
          onChange(updateCharacter(roster, editing.id, details))
          close()
        }}
        onCancel={close}
      />
    )
  }

  return (
    <>
      <Tracker
        key={active.id}
        name={active.name}
        character={active.state}
        onChange={(state) =>
          onChange(updateCharacter(roster, active.id, { state }))
        }
      />
      <CharacterList
        roster={roster}
        onPlay={(id) => onChange(makeActive(roster, id))}
        onEdit={setForm}
        onDelete={(id) => onChange(removeCharacter(roster, id))}
        onCreate={() => setForm('new')}
      />
    </>
  )
}
