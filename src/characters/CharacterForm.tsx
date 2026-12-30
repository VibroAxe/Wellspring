import { useState } from 'react'
import { ConfirmDialog } from '../ConfirmDialog'
import { MODES } from '../modes'
import { type Action, type Mode, guessLuckMaximum } from '../rules/rules'
import { MAX_SORCERER_LEVEL } from '../rules/tables'
import { EXPLAINER_HASH } from '../useView'
import { type Identity, NEW_CHARACTER, type SavedCharacter } from './roster'
import { isValidSheetLink } from './sheetLink'

const LEVELS = Array.from({ length: MAX_SORCERER_LEVEL }, (_, i) => i + 1)

interface CharacterFormProps {
  /** The character to edit; leave out to create one. */
  character?: SavedCharacter
  /** Receives the actions that turn the character into what was entered. */
  onSave: (identity: Identity, actions: Action[]) => void
  /** Leave out when there is nothing to go back to. */
  onCancel?: () => void
}

export function CharacterForm(props: CharacterFormProps) {
  const { character, onSave, onCancel } = props
  const state = (character ?? NEW_CHARACTER).state
  const [name, setName] = useState(character?.name ?? '')
  const [sheetLink, setSheetLink] = useState(character?.sheetLink ?? '')
  const [embedSheet, setEmbedSheet] = useState(character?.embedSheet ?? false)
  const [level, setLevel] = useState(state.sorcererLevel)
  const [mode, setMode] = useState(character ? state.mode : 'wellspring')
  const [spellBonus, setSpellBonus] = useState(
    bonusText(state.maximumBonus.spellPoints),
  )
  const [sorceryBonus, setSorceryBonus] = useState(
    bonusText(state.maximumBonus.sorceryPoints),
  )
  // Wellspring mode has one pool, so it shows one bonus: the two added together.
  const [wellspringBonus, setWellspringBonus] = useState(
    bonusText(
      state.maximumBonus.spellPoints + state.maximumBonus.sorceryPoints,
    ),
  )
  const [hitPointMaximum, setHitPointMaximum] = useState(
    String(state.hitPoints?.maximum ?? ''),
  )
  const [tides, setTides] = useState(state.tidesOfChaos !== null)
  const [lucky, setLucky] = useState(state.luck !== null)
  // Null until the player enters a number: then it is a guess that follows the
  // level. A saved number that matches the guess counts as one.
  const savedLuck = state.luck?.maximum ?? null
  const [enteredLuck, setLuck] = useState(
    savedLuck === null || savedLuck === guessLuckMaximum(state.sorcererLevel)
      ? null
      : String(savedLuck),
  )
  const luck = enteredLuck ?? String(guessLuckMaximum(level))
  const [error, setError] = useState('')
  // After a change of level, what the app cannot work out is checked. Holds what
  // to ask for from the start, so that emptying a box does not remove it.
  const [check, setCheck] = useState<{ hitPoints: boolean } | null>(null)
  const [confirmingMode, setConfirmingMode] = useState(false)

  /** The sorcery point part stays as it was, and spell points take the rest. */
  const spellBonusToSave =
    mode === 'wellspring'
      ? Number(wellspringBonus) - Number(sorceryBonus)
      : Number(spellBonus)

  function changeMode(changed: Mode) {
    setMode(changed)
    // What was entered for one mode carries over to the other.
    if (changed === 'wellspring') {
      setWellspringBonus(bonusText(Number(spellBonus) + Number(sorceryBonus)))
    } else setSpellBonus(bonusText(spellBonusToSave))
  }

  function save() {
    const bonuses = {
      spellPoints: spellBonusToSave,
      sorceryPoints: Number(sorceryBonus),
    }
    const actions: Action[] = []
    // A change of mode comes first, so that what follows adds to full pools.
    if (mode !== state.mode) actions.push({ type: 'set-mode', mode })
    if (level !== state.sorcererLevel) {
      actions.push({ type: 'set-level', sorcererLevel: level })
    }
    for (const pool of ['spellPoints', 'sorceryPoints'] as const) {
      const bonus = bonuses[pool]
      if (bonus !== state.maximumBonus[pool]) {
        actions.push({ type: 'set-maximum-bonus', pool, bonus })
      }
    }
    const maximum = Number(hitPointMaximum) || null
    if (maximum !== (state.hitPoints?.maximum ?? null)) {
      actions.push({ type: 'set-hit-point-maximum', maximum })
    }
    if (tides !== (state.tidesOfChaos !== null)) {
      actions.push({ type: 'set-tides-of-chaos', tracked: tides })
    }
    const luckMaximum = lucky ? Number(luck) : null
    if (luckMaximum !== savedLuck) {
      actions.push({ type: 'set-luck', maximum: luckMaximum })
    }
    onSave(
      { name: name.trim(), sheetLink: sheetLink.trim(), embedSheet },
      actions,
    )
  }

  /** Goes on to the next question, or saves when there is none left. */
  function proceed() {
    const problem =
      findProblem(name, sheetLink, [String(spellBonusToSave), sorceryBonus]) ||
      // Asked for in the check, or ticked: then empty is a problem too.
      findNumberProblem(
        'The hit point maximum',
        check?.hitPoints ? hitPointMaximum || '0' : hitPointMaximum,
      ) ||
      (lucky && findNumberProblem('The number of luck points', luck || '0')) ||
      ''
    setError(problem)
    if (problem) return
    const hitPoints = hitPointMaximum !== ''
    if (
      character &&
      level !== state.sorcererLevel &&
      (hitPoints || lucky) &&
      !check
    ) {
      setCheck({ hitPoints })
      return
    }
    setCheck(null)
    if (character && mode !== state.mode) setConfirmingMode(true)
    else save()
  }

  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault()
        proceed()
      }}
      noValidate
    >
      <h2>{character ? `Edit ${character.name}` : 'New character'}</h2>
      <p>
        <label>
          Name{' '}
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="off"
          />
        </label>
      </p>
      <p>
        <label>
          Sorcerer level{' '}
          <select
            value={level}
            onChange={(event) => setLevel(Number(event.target.value))}
          >
            {LEVELS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <label>
          Mode{' '}
          <select
            value={mode}
            onChange={(event) => changeMode(event.target.value as Mode)}
          >
            {Object.entries(MODES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>{' '}
        {/* A new tab, so that a half-filled form is not lost. */}
        <a href={EXPLAINER_HASH} target="_blank" rel="noreferrer">
          What is the difference?
        </a>
      </p>
      <p>
        <label>
          Hit point maximum{' '}
          <input
            type="number"
            step="1"
            min="1"
            value={hitPointMaximum}
            onChange={(event) => setHitPointMaximum(event.target.value)}
          />
        </label>{' '}
        <small>Leave empty to keep hit points out of the strip.</small>
      </p>
      {mode === 'wellspring' ? (
        <BonusField
          pool="Wellspring"
          value={wellspringBonus}
          onChange={setWellspringBonus}
        />
      ) : (
        <>
          <BonusField
            pool="Spell point"
            value={spellBonus}
            onChange={setSpellBonus}
          />
          <BonusField
            pool="Sorcery point"
            value={sorceryBonus}
            onChange={setSorceryBonus}
          />
        </>
      )}
      <p>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={tides}
            onChange={(event) => setTides(event.target.checked)}
          />{' '}
          Track Tides of Chaos
        </label>{' '}
        <small>For Wild Magic sorcerers. Adds a button to the strip.</small>
      </p>
      <p>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={lucky}
            onChange={(event) => setLucky(event.target.checked)}
          />{' '}
          Track luck points
        </label>{' '}
        <small>For the Lucky feat. Adds a button to the strip.</small>
      </p>
      {lucky && (
        <NumberField
          label="Number of luck points"
          value={luck}
          onChange={setLuck}
        />
      )}
      <p>
        <label>
          Sheet link{' '}
          <input
            type="url"
            placeholder="https://"
            value={sheetLink}
            onChange={(event) => setSheetLink(event.target.value)}
          />
        </label>
      </p>
      <p>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={embedSheet}
            onChange={(event) => setEmbedSheet(event.target.checked)}
          />{' '}
          Show the sheet below the strip
        </label>{' '}
        <small>
          Some sites stay blank here, or show you logged out. If so, use Open
          sheet in the menu instead.
        </small>
      </p>
      {error && !check && <p role="alert">{error}</p>}
      <div className="buttons">
        <button type="submit" className="primary">
          {character ? 'Save' : 'Create character'}
        </button>{' '}
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      {check && (
        <ConfirmDialog
          title={`Level ${state.sorcererLevel} to ${level}`}
          confirmLabel="Save"
          onCancel={() => {
            setCheck(null)
            setError('')
          }}
          onConfirm={proceed}
        >
          <p>Is this still right? The app cannot tell from your level.</p>
          {check.hitPoints && (
            <NumberField
              label="Hit point maximum"
              value={hitPointMaximum}
              onChange={setHitPointMaximum}
            />
          )}
          {lucky && (
            <NumberField
              label="Number of luck points"
              value={luck}
              onChange={setLuck}
            />
          )}
          {error && <p role="alert">{error}</p>}
        </ConfirmDialog>
      )}
      {confirmingMode && (
        <ConfirmDialog
          title={`Switch to ${MODES[mode]}?`}
          confirmLabel="Switch mode"
          onCancel={() => setConfirmingMode(false)}
          onConfirm={save}
        >
          <p>
            This resets your character as a long rest would: every point and
            every use comes back.
          </p>
          {mode === 'wellspring' && (
            <p>Wellspring mode is homebrew and needs your DM’s approval.</p>
          )}
        </ConfirmDialog>
      )}
    </form>
  )
}

function findNumberProblem(what: string, text: string) {
  const value = Number(text)
  return text !== '' && !(Number.isSafeInteger(value) && value > 0)
    ? `${what} must be a whole number, 1 or more.`
    : ''
}

interface NumberFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
}

/** For a whole number, 1 or more. */
function NumberField({ label, value, onChange }: NumberFieldProps) {
  return (
    <p>
      <label>
        {label}{' '}
        <input
          type="number"
          step="1"
          min="1"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    </p>
  )
}

interface BonusFieldProps {
  pool: string
  value: string
  onChange: (value: string) => void
}

function BonusField({ pool, value, onChange }: BonusFieldProps) {
  return (
    <p>
      <label>
        {pool} maximum bonus{' '}
        <input
          type="number"
          step="1"
          placeholder="0"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    </p>
  )
}

const bonusText = (bonus: number) => (bonus === 0 ? '' : String(bonus))

function findProblem(name: string, sheetLink: string, bonuses: string[]) {
  if (name.trim() === '') return 'Give your character a name.'
  if (!bonuses.every((bonus) => Number.isSafeInteger(Number(bonus)))) {
    return 'A maximum bonus must be a whole number.'
  }
  if (!isValidSheetLink(sheetLink.trim())) {
    return 'The sheet link must start with https:// or http://.'
  }
  return ''
}
