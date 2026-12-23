import {
  BY_SORCERER_LEVEL,
  CAST_COST,
  HIGH_LEVELS,
  type HighLevel,
  MAX_SORCERER_LEVEL,
  SPELL_LEVELS,
  type SpellLevel,
} from './tables'

export interface Character {
  sorcererLevel: number
  spellPoints: number
  sorceryPoints: number
  usedHighLevelCasts: readonly HighLevel[]
}

export type Pool = 'spellPoints' | 'sorceryPoints'

export type Action =
  | { type: 'cast'; spellLevel: SpellLevel }
  | { type: 'adjust'; pool: Pool; by: number }
  | { type: 'restore-high-level-cast'; spellLevel: HighLevel }
  | { type: 'long-rest' }
  | { type: 'set-level'; sorcererLevel: number }

export type Refusal =
  | 'spell-level-not-castable'
  | 'not-enough-spell-points'
  | 'high-level-cast-used'
  | 'high-level-cast-not-used'
  | 'below-zero'
  | 'above-maximum'
  | 'invalid-sorcerer-level'

export type Result =
  { ok: true; character: Character } | { ok: false; refusal: Refusal }

function rowFor(sorcererLevel: number) {
  const row = BY_SORCERER_LEVEL[sorcererLevel]
  if (!row) throw new RangeError(`No sorcerer level ${sorcererLevel}`)
  return row
}

export function spellPointMaximum(sorcererLevel: number): number {
  return rowFor(sorcererLevel).spellPoints
}

export function sorceryPointMaximum(sorcererLevel: number): number {
  return sorcererLevel >= 2 ? sorcererLevel : 0
}

export function castableSpellLevels(sorcererLevel: number): SpellLevel[] {
  const { highestSpellLevel } = rowFor(sorcererLevel)
  return SPELL_LEVELS.filter((level) => level <= highestSpellLevel)
}

/** A character at the given sorcerer level, as after a long rest. */
export function newCharacter(sorcererLevel: number): Character {
  return {
    sorcererLevel,
    spellPoints: spellPointMaximum(sorcererLevel),
    sorceryPoints: sorceryPointMaximum(sorcererLevel),
    usedHighLevelCasts: [],
  }
}

function isHighLevel(spellLevel: SpellLevel): spellLevel is HighLevel {
  return HIGH_LEVELS.some((level) => level === spellLevel)
}

export function isHighLevelCastUsed(
  character: Character,
  spellLevel: SpellLevel,
): spellLevel is HighLevel {
  return (
    isHighLevel(spellLevel) && character.usedHighLevelCasts.includes(spellLevel)
  )
}

/** The character after an action, or the reason the rules refuse it. */
export function transition(character: Character, action: Action): Result {
  switch (action.type) {
    case 'cast':
      return cast(character, action.spellLevel)
    case 'adjust':
      return adjust(character, action.pool, action.by)
    case 'restore-high-level-cast':
      return restoreHighLevelCast(character, action.spellLevel)
    case 'long-rest':
      return allow(newCharacter(character.sorcererLevel))
    case 'set-level':
      return setLevel(character, action.sorcererLevel)
  }
}

function allow(character: Character): Result {
  return { ok: true, character }
}

function refuse(refusal: Refusal): Result {
  return { ok: false, refusal }
}

function cast(character: Character, spellLevel: SpellLevel): Result {
  if (!castableSpellLevels(character.sorcererLevel).includes(spellLevel)) {
    return refuse('spell-level-not-castable')
  }
  if (isHighLevelCastUsed(character, spellLevel)) {
    return refuse('high-level-cast-used')
  }
  const spellPoints = character.spellPoints - CAST_COST[spellLevel]
  if (spellPoints < 0) return refuse('not-enough-spell-points')
  const usedHighLevelCasts = isHighLevel(spellLevel)
    ? [...character.usedHighLevelCasts, spellLevel]
    : character.usedHighLevelCasts
  return allow({ ...character, spellPoints, usedHighLevelCasts })
}

// For DM rulings. Returning the points as well is left to adjust.
function restoreHighLevelCast(
  character: Character,
  spellLevel: HighLevel,
): Result {
  if (!isHighLevelCastUsed(character, spellLevel)) {
    return refuse('high-level-cast-not-used')
  }
  return allow({
    ...character,
    usedHighLevelCasts: character.usedHighLevelCasts.filter(
      (level) => level !== spellLevel,
    ),
  })
}

function adjust(character: Character, pool: Pool, by: number): Result {
  const value = character[pool] + by
  if (value < 0) return refuse('below-zero')
  // Spell points have no upper bound: they may go over-maximum (ADR 0003).
  if (
    pool === 'sorceryPoints' &&
    value > sorceryPointMaximum(character.sorcererLevel)
  ) {
    return refuse('above-maximum')
  }
  return allow({ ...character, [pool]: value })
}

// A level up is not a rest: it only adds the growth in each maximum (ADR 0010).
function setLevel(character: Character, sorcererLevel: number): Result {
  if (
    !Number.isInteger(sorcererLevel) ||
    sorcererLevel < 1 ||
    sorcererLevel > MAX_SORCERER_LEVEL
  ) {
    return refuse('invalid-sorcerer-level')
  }
  const follow = (current: number, maximum: (level: number) => number) =>
    Math.max(
      0,
      current + maximum(sorcererLevel) - maximum(character.sorcererLevel),
    )
  return allow({
    ...character,
    sorcererLevel,
    spellPoints: follow(character.spellPoints, spellPointMaximum),
    sorceryPoints: follow(character.sorceryPoints, sorceryPointMaximum),
  })
}
