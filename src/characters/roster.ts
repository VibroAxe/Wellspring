import { DEFAULT_LOOK, type Look } from '../look'
import { type Character, newCharacter } from '../rules/rules'

export interface HistoryEntry {
  /** What the log shows. */
  label: string
  /** The state to go back to. */
  before: Character
  /** A hit's concentration DC, or null for what makes the last one old news. */
  concentration?: number | null
  /** Set for a cast that brought Tides of Chaos back, so calls for a surge. */
  surge?: boolean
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

const nextId = (characters: readonly SavedCharacter[]) =>
  1 + Math.max(0, ...characters.map(({ id }) => id))

export function addCharacter(
  { characters }: Roster,
  details: CharacterDetails,
): Roster {
  const id = nextId(characters)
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

/** Adds another roster's characters, and never changes or removes one. Those
    already here exactly as they are in the other roster are left out. */
export function mergeRosters(roster: Roster, other: Roster) {
  const characters = [...roster.characters]
  const added: string[] = []
  const alreadyHere: string[] = []
  let { activeId } = roster
  for (const character of other.characters) {
    const { name } = character
    if (roster.characters.some((existing) => isCopy(existing, character))) {
      alreadyHere.push(name)
      continue
    }
    const id = nextId(characters)
    const taken = new Set(characters.map((existing) => existing.name))
    let newName = name
    for (let copy = 2; taken.has(newName); copy++) newName = `${name} (${copy})`
    characters.push({ ...character, id, name: newName })
    added.push(newName)
    if (roster.activeId === null && character.id === other.activeId) {
      activeId = id
    }
  }
  return { roster: { characters, activeId }, added, alreadyHere }
}

/** The same in everything but id, and perhaps a number added to the name. */
function isCopy(existing: SavedCharacter, character: SavedCharacter) {
  const suffix = existing.name.startsWith(character.name)
    ? existing.name.slice(character.name.length)
    : null
  if (suffix === null || !/^( \(\d+\))?$/.test(suffix)) return false
  const { name, id } = character
  return isEqual({ ...existing, name, id }, character)
}

/** For values as JSON has them. The order of an object's keys is no matter. */
function isEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const [inA, inB] = [new Map(Object.entries(a)), new Map(Object.entries(b))]
  return (
    inA.size === inB.size &&
    [...inA].every(
      ([key, value]) => inB.has(key) && isEqual(value, inB.get(key)),
    )
  )
}

/** The concentration DC of the last hit, until it is old news. */
export const lastConcentration = ({ history }: SavedCharacter) =>
  history.findLast(({ concentration }) => concentration !== undefined)
    ?.concentration ?? null
