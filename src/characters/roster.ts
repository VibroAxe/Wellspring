import { DEFAULT_LOOK, type Look } from '../look'
import { type Character, newCharacter } from '../rules/rules'

export interface HistoryEntry {
  /** What the log shows. */
  label: string
  /** The state to go back to. */
  before: Character
}

export interface SavedCharacter {
  id: number
  name: string
  /** Empty when the character has none. */
  sheetLink: string
  /** Whether to frame the sheet below the strip. */
  embedSheet: boolean
  look: Look
  /** Everything the rules know about the character. */
  state: Character
  /** Actions that can be undone, oldest first. */
  history: readonly HistoryEntry[]
}

/** What the rules know nothing about, so undo leaves alone. */
export type Identity = Pick<SavedCharacter, 'name' | 'sheetLink' | 'embedSheet'>

export type CharacterDetails = Omit<SavedCharacter, 'id' | 'look' | 'history'>

/** What the create form starts from. */
export const NEW_CHARACTER: SavedCharacter = {
  id: 0,
  name: '',
  sheetLink: '',
  embedSheet: false,
  look: DEFAULT_LOOK,
  state: newCharacter(1),
  history: [],
}

/** Exactly one character is active, unless there are none. */
export interface Roster {
  characters: readonly SavedCharacter[]
  activeId: number | null
}

export const EMPTY_ROSTER: Roster = { characters: [], activeId: null }

export function activeCharacter(roster: Roster): SavedCharacter | undefined {
  return roster.characters.find(({ id }) => id === roster.activeId)
}

export function addCharacter(
  { characters }: Roster,
  details: CharacterDetails,
): Roster {
  const id = 1 + Math.max(0, ...characters.map((character) => character.id))
  return {
    characters: [
      ...characters,
      { ...details, id, look: DEFAULT_LOOK, history: [] },
    ],
    activeId: id,
  }
}

export function updateCharacter(
  roster: Roster,
  id: number,
  change: Partial<Omit<SavedCharacter, 'id'>>,
): Roster {
  return {
    ...roster,
    characters: roster.characters.map((character) =>
      character.id === id ? { ...character, ...change } : character,
    ),
  }
}

export function makeActive(roster: Roster, id: number): Roster {
  return { ...roster, activeId: id }
}

/** If the active character is removed, the next in the list becomes active. */
export function removeCharacter(roster: Roster, id: number): Roster {
  const index = roster.characters.findIndex((character) => character.id === id)
  const characters = roster.characters.filter(
    (character) => character.id !== id,
  )
  if (id !== roster.activeId) return { ...roster, characters }
  const next = characters[index] ?? characters.at(-1)
  return { characters, activeId: next?.id ?? null }
}
