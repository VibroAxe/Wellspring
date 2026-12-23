import { type Action, transition } from '../rules/rules'
import { describeAction } from './describeAction'
import type { SavedCharacter } from './roster'

const HISTORY_LIMIT = 50

/** The character after an action, or unchanged if the rules refuse it. */
export function perform(
  character: SavedCharacter,
  action: Action,
): SavedCharacter {
  const before = character.state
  const result = transition(before, action)
  if (!result.ok) return character
  const state = result.character
  const entry = { label: describeAction(action, before, state), before }
  return {
    ...character,
    state,
    history: [...character.history, entry].slice(-HISTORY_LIMIT),
  }
}

/** Takes back the last action, if there is one. */
export function undo(character: SavedCharacter): SavedCharacter {
  const last = character.history.at(-1)
  if (!last) return character
  return {
    ...character,
    state: last.before,
    history: character.history.slice(0, -1),
  }
}
