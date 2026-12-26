import { type ReactNode, useEffect, useLayoutEffect, useState } from 'react'
import { Backup, type LoadResult } from './characters/Backup'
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
import { applyLook, DEFAULT_LOOK } from './look'
import { LookSettings } from './LookSettings'
import {
  checkForNewVersion,
  forgetCheck,
  hasCheckedForNewVersion,
} from './newVersion'
import { Tracker } from './Tracker'
import { Upwelling } from './Upwelling'
import { useLightning } from './useLightning'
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

  const active = loaded.ok ? activeCharacter(loaded.roster) : undefined
  const { theme, appearance } = active?.look ?? DEFAULT_LOOK
  // Before the browser draws, so that a switch does not flash the old colours.
  useLayoutEffect(() => applyLook({ theme, appearance }), [theme, appearance])

  useEffect(() => {
    if (loaded.ok) forgetCheck()
    else if (!hasCheckedForNewVersion()) checkForNewVersion()
  }, [loaded])

  function change(roster: Roster) {
    setLoaded({ ok: true, roster })
    setSaveFailed(!save(roster))
  }

  return (
    <>
      {saveFailed && (
        <p role="alert" className="alert">
          Your last change could not be saved in this browser. It will be lost
          when you close this page.
        </p>
      )}
      {loaded.ok ? (
        <Characters roster={loaded.roster} onChange={change} />
      ) : (
        <Page>
          {hasCheckedForNewVersion() ? (
            <UnreadableCharacters
              newer={loaded.newer}
              onReload={() => setLoaded(load())}
            />
          ) : (
            <p role="status">Checking for a new version of Wellspring.</p>
          )}
        </Page>
      )}
    </>
  )
}

/** The layout when there is no character to show a strip for. */
function Page({ children }: { children: ReactNode }) {
  const { storm } = useLightning()
  return (
    <main className="page">
      <Upwelling storm={storm} />
      <h1>Wellspring</h1>
      {children}
      <ExplainerLink />
    </main>
  )
}

function ExplainerLink() {
  return (
    <p>
      <a href={EXPLAINER_HASH}>About the Sorcerous Wellspring feat</a>
    </p>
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

  // Kept here, as loading the first characters replaces the whole page.
  const [result, setResult] = useState<LoadResult | null>(null)
  const backup = (
    <Backup
      roster={roster}
      // Out of date once anything has changed.
      message={result?.roster === roster ? result.message : null}
      onLoad={(loaded) => {
        setResult(loaded)
        if (loaded.roster !== roster) onChange(loaded.roster)
      }}
    />
  )

  const createForm = (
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
  if (!active) {
    return (
      <Page>
        {createForm}
        {backup}
      </Page>
    )
  }

  const editing = roster.characters.find(({ id }) => id === form)
  const editForm = editing && (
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

  const changeActive = (changed: SavedCharacter) =>
    onChange(updateCharacter(roster, active.id, changed))

  return (
    <Tracker
      character={active}
      onAction={(action) => changeActive(perform(active, action))}
      onUndo={() => changeActive(undo(active))}
      form={form === 'new' ? createForm : editForm}
    >
      <CharacterList
        roster={roster}
        onPlay={(id) => onChange(makeActive(roster, id))}
        onEdit={setForm}
        onDelete={(id) => onChange(removeCharacter(roster, id))}
        onCreate={() => setForm('new')}
      />
      {backup}
      <LookSettings
        name={active.name}
        look={active.look}
        onChange={(look) => changeActive({ ...active, look })}
      />
      <ExplainerLink />
    </Tracker>
  )
}
