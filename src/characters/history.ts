import {
  type Action,
  type Character,
  concentrationDifficulty,
  transition,
} from '../rules/rules'
import { describeAction } from './describeAction'
import type { HistoryEntry, SavedCharacter } from './roster'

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
  const concentration = concentrationAfter(action, state)
  const label = describeAction(action, before, state)
  const entry: HistoryEntry = { label, before }
  if (concentration !== undefined) {
    entry.concentration = concentration
    if (concentration) entry.label += ` (concentration DC ${concentration})`
  }
  if (action.type === 'cast' && before.tidesOfChaos === 'used') {
    entry.surge = true
    entry.label += ' (roll for a surge)'
  }
  return {
    ...character,
    state,
    history: [...character.history, entry].slice(-HISTORY_LIMIT),
  }
}

/** Undefined for an action that has nothing to do with it. */
function concentrationAfter(action: Action, { hitPoints }: Character) {
  switch (action.type) {
    case 'damage':
      // Nobody concentrates at zero hit points, so there is no save to make.
      return hitPoints?.current ? concentrationDifficulty(action.points) : null
    case 'short-rest':
    case 'long-rest':
      return null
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
