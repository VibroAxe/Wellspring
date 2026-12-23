import type { Character } from '../rules/rules'

export interface SavedCharacter {
  id: number
  name: string
  /** Empty when the character has none. */
  sheetLink: string
  /** Everything the rules know about the character. */
  state: Character
}

export type CharacterDetails = Omit<SavedCharacter, 'id'>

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
  return { characters: [...characters, { ...details, id }], activeId: id }
}

export function updateCharacter(
  roster: Roster,
  id: number,
  change: Partial<CharacterDetails>,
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
