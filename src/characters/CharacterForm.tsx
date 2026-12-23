import { type FormEvent, useState } from 'react'
import { ConfirmDialog } from '../ConfirmDialog'
import { MODES } from '../modes'
import {
  type Action,
  type Character,
  type Mode,
  newCharacter,
  transition,
} from '../rules/rules'
import { MAX_SORCERER_LEVEL } from '../rules/tables'
import { EXPLAINER_HASH } from '../useView'
import type { CharacterDetails } from './roster'
import { isValidSheetLink } from './sheetLink'

const LEVELS = Array.from({ length: MAX_SORCERER_LEVEL }, (_, i) => i + 1)

interface CharacterFormProps {
  /** The character to edit; leave out to create one. */
  character?: CharacterDetails
  onSave: (details: CharacterDetails) => void
  /** Leave out when there is nothing to go back to. */
  onCancel?: () => void
}

export function CharacterForm(props: CharacterFormProps) {
  const { character, onSave, onCancel } = props
  const state = character?.state ?? newCharacter(1)
  const [name, setName] = useState(character?.name ?? '')
  const [sheetLink, setSheetLink] = useState(character?.sheetLink ?? '')
  const [level, setLevel] = useState(state.sorcererLevel)
  const [mode, setMode] = useState(state.mode)
  const [spellBonus, setSpellBonus] = useState(
    bonusText(state.maximumBonus.spellPoints),
  )
  const [sorceryBonus, setSorceryBonus] = useState(
    bonusText(state.maximumBonus.sorceryPoints),
  )
  const [error, setError] = useState('')
  const [confirmingMode, setConfirmingMode] = useState(false)

  function save() {
    // A change of mode comes first, so that what follows adds to full pools.
    const actions: Action[] = [
      { type: 'set-level', sorcererLevel: level },
      {
        type: 'set-maximum-bonus',
        pool: 'spellPoints',
        bonus: Number(spellBonus),
      },
      {
        type: 'set-maximum-bonus',
        pool: 'sorceryPoints',
        bonus: Number(sorceryBonus),
      },
    ]
    if (mode !== state.mode) actions.unshift({ type: 'set-mode', mode })
    onSave({
      name: name.trim(),
      sheetLink: sheetLink.trim(),
      state: applyAll(state, actions),
    })
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const problem = findProblem(name, sheetLink, [spellBonus, sorceryBonus])
    setError(problem)
    if (problem) return
    if (character && mode !== state.mode) setConfirmingMode(true)
    else save()
  }

  return (
    <form onSubmit={submit} noValidate>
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
            onChange={(event) => setMode(event.target.value as Mode)}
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
          Spell point maximum bonus{' '}
          <input
            type="number"
            step="1"
            placeholder="0"
            value={spellBonus}
            onChange={(event) => setSpellBonus(event.target.value)}
          />
        </label>
      </p>
      <p>
        <label>
          Sorcery point maximum bonus{' '}
          <input
            type="number"
            step="1"
            placeholder="0"
            value={sorceryBonus}
            onChange={(event) => setSorceryBonus(event.target.value)}
          />
        </label>
      </p>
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
      {error && <p role="alert">{error}</p>}
      <button type="submit">
        {character ? 'Save' : 'Create character'}
      </button>{' '}
      {onCancel && (
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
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

function applyAll(state: Character, actions: Action[]): Character {
  return actions.reduce((current, action) => {
    const result = transition(current, action)
    return result.ok ? result.character : current
  }, state)
}
