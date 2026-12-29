import { type ReactNode, useEffect, useState } from 'react'
import { lastConcentration, type SavedCharacter } from './characters/roster'
import { HitEffects } from './HitEffects'
import { MODES } from './modes'
import { PlayPanels } from './PlayPanels'
import { type Action, callsForSurge } from './rules/rules'
import { Sigils } from './Sigils'
import { Strip } from './Strip'
import { SurgeDialog } from './SurgeDialog'
import { Upwelling } from './Upwelling'
import { useHitEffects } from './useHitEffects'
import { useLightning } from './useLightning'

// With this much height, the drawer fits below the strip from the start.
const TALL_WINDOW = 600

interface TrackerProps {
  character: SavedCharacter
  onAction: (action: Action) => void
  onUndo: () => void
  /** Takes the drawer over, for creating or editing a character. */
  form: ReactNode
  /** The end of the drawer: character switching and settings. */
  children: ReactNode
}

/** The strip, with the drawer or the embedded sheet below it. */
export function Tracker(props: TrackerProps) {
  const { character, onUndo, form, children } = props
  const { name, sheetLink, state, history } = character
  const embedded = character.embedSheet && sheetLink !== ''
  const [drawerOpen, setDrawerOpen] = useState(
    () => !embedded && window.innerHeight >= TALL_WINDOW,
  )
  const sheetShown = embedded && !drawerOpen

  // A form is often opened from far down the drawer. Without this, what comes
  // next would start out of sight, behind the strip.
  const formOpen = Boolean(form)
  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [character.id, formOpen])

  const Backdrop = character.look.theme === 'parchment' ? Sigils : Upwelling
  const { storm, strikeFor } = useLightning()
  const { effect, showEffect } = useHitEffects()
  const [surging, setSurging] = useState(false)
  const onAction = (action: Action) => {
    props.onAction(action)
    strikeFor(action, state)
    showEffect(action, state)
    if (callsForSurge(action, state)) setSurging(true)
  }

  const openSheet = sheetLink !== '' && (
    <a className="button" href={sheetLink} target="_blank" rel="noreferrer">
      Open sheet
    </a>
  )

  return (
    <div className={drawerOpen ? 'tracker drawer-open' : 'tracker'}>
      <h1 className="visually-hidden">Wellspring</h1>
      <Backdrop storm={storm} over={sheetShown} />
      <HitEffects effect={effect} />
      {surging && <SurgeDialog onClose={() => setSurging(false)} />}
      <Strip
        character={state}
        onAction={onAction}
        lastAction={history.at(-1)?.label}
        concentration={lastConcentration(character)}
        onUndo={onUndo}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen(!drawerOpen)}
      />
      {/* Hidden, not removed, so that a half-filled form is kept. */}
      <main className="drawer" hidden={!drawerOpen}>
        {form || (
          <>
            <div className="who">
              <h2>
                {name}
                <small>
                  <span className="visually-hidden">, </span>level{' '}
                  {state.sorcererLevel}, {MODES[state.mode]}
                </small>
              </h2>
              {openSheet}
            </div>
            <PlayPanels
              key={character.id}
              character={state}
              onAction={onAction}
              history={history}
            />
            {children}
          </>
        )}
      </main>
      {embedded && (
        <main className="sheet" hidden={!sheetShown}>
          <iframe
            title="Character sheet"
            src={sheetLink}
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-storage-access-by-user-activation"
          />
        </main>
      )}
    </div>
  )
}
