import { knownLook } from '../look'
import {
  type Character,
  sorceryPointMaximum,
  wellspringMaximum,
  luckMaximum,
} from '../rules/rules'
import {
  HIGH_LEVELS,
  INNATE_SORCERY_USES,
  MAX_SORCERER_LEVEL,
} from '../rules/tables'
import {
  EMPTY_ROSTER,
  type HistoryEntry,
  type Roster,
  type SavedCharacter,
} from './roster'
import { isValidSheetLink } from './sheetLink'

export const RECORD_KEY = 'wellspring'
const COPY_KEY = 'wellspring-unreadable-'

// Raise this when the record's shape changes, and convert older versions in
// readRecord() so that nobody loses a character (ADR 0006).
// 2: each character has a look.
// 3: each state has hit points.
// 4: and how many temporary ones were gained.
// 5: each state has Tides of Chaos.
// 6: each state has luck points.
// 7: which can be a guess.
const VERSION = 7

export type Loaded =
  | { ok: true; roster: Roster }
  /** Newer: saved by a later version of the app, so probably not damaged. */
  | { ok: false; newer: boolean }

/** Reads the saved characters. Never changes what is stored. */
export function load(): Loaded {
  let text: string | null
  try {
    text = localStorage.getItem(RECORD_KEY)
  } catch {
    // Storage is blocked, so there is nothing to lose; saving will report it.
    return { ok: true, roster: EMPTY_ROSTER }
  }
  if (text === null) return { ok: true, roster: EMPTY_ROSTER }
  return readRecord(text)
}

/** Checks a record, from here or from a backup, and upgrades an older one. */
export function readRecord(text: string): Loaded {
  try {
    const record = upgraded(JSON.parse(text))
    if (
      isObject(record) &&
      isWholeNumber(record.version, 1, VERSION) &&
      isRoster(record)
    ) {
      const { activeId } = record
      const characters = record.characters.map((character) => ({
        ...character,
        look: knownLook(character.look),
      }))
      return { ok: true, roster: { characters, activeId } }
    }
    if (isObject(record) && isWholeNumber(record.version, VERSION + 1)) {
      return { ok: false, newer: true }
    }
  } catch {
    // Not JSON.
  }
  return { ok: false, newer: false }
}

export const writeRecord = (roster: Roster) =>
  JSON.stringify({ version: VERSION, ...roster })

/** Returns whether the characters were saved. */
export function save(roster: Roster): boolean {
  try {
    localStorage.setItem(RECORD_KEY, writeRecord(roster))
    return true
  } catch {
    return false
  }
}

/** Sets an unreadable record aside. Returns false, wiping nothing, on failure. */
export function startFresh(): boolean {
  try {
    const text = localStorage.getItem(RECORD_KEY)
    if (text !== null) {
      let copy = 1
      while (localStorage.getItem(COPY_KEY + copy) !== null) copy++
      localStorage.setItem(COPY_KEY + copy, text)
      localStorage.removeItem(RECORD_KEY)
    }
    return true
  } catch {
    return false
  }
}

/** Fills in what versions 3 to 6 added, in a freshly parsed record. */
function upgraded(record: unknown): unknown {
  if (!isObject(record) || !isWholeNumber(record.version, 1, 6)) return record
  const { characters } = record
  if (!Array.isArray(characters)) return record
  for (const character of characters) {
    const history = Array.isArray(character?.history) ? character.history : []
    const befores = history.map((entry: HistoryEntry) => entry?.before)
    for (const state of [character?.state, ...befores]) {
      if (!isObject(state)) continue
      if (Number(record.version) < 6) state.luck = null
      if (Number(record.version) < 5) state.tidesOfChaos = null
      if (Number(record.version) < 3) state.hitPoints = null
      else if (record.version === 3 && isObject(state.hitPoints)) {
        state.hitPoints.temporaryMaximum = state.hitPoints.temporary
      }
    }
  }
  return record
}

type Unchecked<T> = { [K in keyof T]?: unknown }

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isWholeNumber(
  value: unknown,
  min: number,
  max = Infinity,
): value is number {
  return (
    Number.isSafeInteger(value) && Number(value) >= min && Number(value) <= max
  )
}

/** Leaves out the look, which readRecord() puts right instead. */
function isRoster(record: Unchecked<Roster>): record is Roster {
  const { characters, activeId } = record
  if (!Array.isArray(characters) || !characters.every(isSavedCharacter)) {
    return false
  }
  const ids = characters.map(({ id }) => id)
  if (new Set(ids).size !== ids.length) return false
  return ids.length === 0
    ? activeId === null
    : ids.some((id) => id === activeId)
}

function isSavedCharacter(value: unknown): value is SavedCharacter {
  if (!isObject(value)) return false
  const character: Unchecked<SavedCharacter> = value
  const { id, name, sheetLink, embedSheet, state, history } = character
  return (
    isWholeNumber(id, 1) &&
    typeof name === 'string' &&
    name.trim() !== '' &&
    typeof sheetLink === 'string' &&
    isValidSheetLink(sheetLink) &&
    typeof embedSheet === 'boolean' &&
    isCharacter(state) &&
    Array.isArray(history) &&
    history.every(isHistoryEntry)
  )
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  return (
    isObject(value) &&
    typeof value.label === 'string' &&
    (value.concentration == null || isWholeNumber(value.concentration, 1)) &&
    isCharacter(value.before)
  )
}

function isHitPoints(value: unknown): value is Character['hitPoints'] {
  if (value === null) return true
  return (
    isObject(value) &&
    isWholeNumber(value.maximum, 1) &&
    isWholeNumber(value.current, 0, Number(value.maximum)) &&
    isWholeNumber(value.temporaryMaximum, 0) &&
    isWholeNumber(value.temporary, 0, Number(value.temporaryMaximum))
  )
}

function isLuck(
  value: unknown,
  sorcererLevel: number,
): value is Character['luck'] {
  if (value === null) return true
  if (!isObject(value)) return false
  const { maximum } = value
  if (maximum !== 'guess' && !isWholeNumber(maximum, 1)) return false
  const most = luckMaximum({ sorcererLevel, luck: { maximum, left: 0 } })
  return isWholeNumber(value.left, 0, most)
}

function isCharacter(value: unknown): value is Character {
  if (!isObject(value)) return false
  const { maximumBonus, usedHighLevelCasts } = value
  const sized =
    isWholeNumber(value.sorcererLevel, 1, MAX_SORCERER_LEVEL) &&
    isObject(maximumBonus) &&
    Number.isSafeInteger(maximumBonus.spellPoints) &&
    Number.isSafeInteger(maximumBonus.sorceryPoints) &&
    Array.isArray(usedHighLevelCasts) &&
    usedHighLevelCasts.every((level) => HIGH_LEVELS.includes(level)) &&
    typeof value.shortRestUsed === 'boolean' &&
    isWholeNumber(value.innateSorceryUses, 0, INNATE_SORCERY_USES) &&
    isHitPoints(value.hitPoints) &&
    isLuck(value.luck, Number(value.sorcererLevel)) &&
    [null, 'ready', 'used'].includes(value.tidesOfChaos as string | null)
  if (!sized) return false
  // The level and bonuses are sound, so the maximums can be worked out.
  const size = value as unknown as Character
  switch (value.mode) {
    case 'standard':
      return (
        isWholeNumber(value.spellPoints, 0) &&
        isWholeNumber(value.sorceryPoints, 0, sorceryPointMaximum(size))
      )
    case 'wellspring':
      return isWholeNumber(value.wellspring, 0, wellspringMaximum(size))
    default:
      return false
  }
}
