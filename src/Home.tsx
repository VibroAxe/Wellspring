import { useEffect, useState } from 'react'
import { CharacterForm } from './characters/CharacterForm'
import { CharacterList } from './characters/CharacterList'
import {
  activeCharacter,
  addCharacter,
  makeActive,
  NEW_CHARACTER,
  removeCharacter,
  type Roster,
  type SavedCharacter,
  updateCharacter,
} from './characters/roster'
import { perform, undo } from './characters/history'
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
        onSave={(identity, actions) => {
          // Creating a character is not something to undo, so keep no history.
          const { state } = actions.reduce(perform, NEW_CHARACTER)
          onChange(addCharacter(roster, { ...identity, state }))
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
        onSave={(identity, actions) => {
          const edited = actions.reduce(perform, { ...editing, ...identity })
          onChange(updateCharacter(roster, editing.id, edited))
          close()
        }}
        onCancel={close}
      />
    )
  }

  const changeActive = (changed: SavedCharacter) =>
    onChange(updateCharacter(roster, active.id, changed))

  return (
    <>
      <Tracker
        key={active.id}
        character={active}
        onAction={(action) => changeActive(perform(active, action))}
        onUndo={() => changeActive(undo(active))}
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
