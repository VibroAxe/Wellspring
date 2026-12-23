import {
  BY_SORCERER_LEVEL,
  CAST_COST,
  FUND_LEVELS,
  FUND_SORCERER_LEVEL,
  type FundLevel,
  HIGH_LEVELS,
  type HighLevel,
  INNATE_SORCERY_USES,
  MAX_SORCERER_LEVEL,
  SHORT_REST_SORCERER_LEVEL,
  SPELL_LEVELS,
  type SpellLevel,
} from './tables'

export interface Character {
  sorcererLevel: number
  spellPoints: number
  sorceryPoints: number
  usedHighLevelCasts: readonly HighLevel[]
  shortRestUsed: boolean
  innateSorceryUses: number
}

export type Pool = 'spellPoints' | 'sorceryPoints'

export type Action =
  | { type: 'cast'; spellLevel: SpellLevel }
  | { type: 'adjust'; pool: Pool; by: number }
  | { type: 'fund'; spellLevel: FundLevel }
  | { type: 'burn'; spellLevel: SpellLevel }
  | { type: 'restore-high-level-cast'; spellLevel: HighLevel }
  | { type: 'use-innate-sorcery' }
  | { type: 'restore-innate-sorcery' }
  | { type: 'short-rest' }
  | { type: 'long-rest' }
  | { type: 'set-level'; sorcererLevel: number }

export type Refusal =
  | 'spell-level-not-castable'
  | 'not-enough-spell-points'
  | 'spell-level-not-fundable'
  | 'not-enough-sorcery-points'
  | 'no-sorcery-points-yet'
  | 'high-level-cast-used'
  | 'high-level-cast-not-used'
  | 'no-innate-sorcery-uses'
  | 'all-innate-sorcery-uses-left'
  | 'no-short-rest-yet'
  | 'short-rest-used'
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

export function fundableSpellLevels(sorcererLevel: number): FundLevel[] {
  return FUND_LEVELS.filter(
    (level) => sorcererLevel >= FUND_SORCERER_LEVEL[level],
  )
}

/** The points a short rest returns: none before it is available. */
export function shortRestRecovery(sorcererLevel: number): number {
  return sorcererLevel >= SHORT_REST_SORCERER_LEVEL
    ? Math.floor(sorcererLevel / 2)
    : 0
}

/** A character at the given sorcerer level, as after a long rest. */
export function newCharacter(sorcererLevel: number): Character {
  return {
    sorcererLevel,
    spellPoints: spellPointMaximum(sorcererLevel),
    sorceryPoints: sorceryPointMaximum(sorcererLevel),
    usedHighLevelCasts: [],
    shortRestUsed: false,
    innateSorceryUses: INNATE_SORCERY_USES,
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

/** How many spell points are held above the maximum. */
export function overMaximum(character: Character): number {
  return Math.max(
    0,
    character.spellPoints - spellPointMaximum(character.sorcererLevel),
  )
}

export interface BurnOutcome {
  cost: number
  gained: number
  /** Sorcery points that would go above the maximum, so are not gained. */
  lost: number
  usesHighLevelCast: boolean
}

/** What a burn would do, so that the player can be asked before it happens. */
export function burnOutcome(
  character: Character,
  spellLevel: SpellLevel,
): BurnOutcome {
  const room =
    sorceryPointMaximum(character.sorcererLevel) - character.sorceryPoints
  const gained = Math.min(spellLevel, room)
  return {
    cost: CAST_COST[spellLevel],
    gained,
    lost: spellLevel - gained,
    usesHighLevelCast: isHighLevel(spellLevel),
  }
}

/** The character after an action, or the reason the rules refuse it. */
export function transition(character: Character, action: Action): Result {
  switch (action.type) {
    case 'cast':
      return spendSpellLevel(character, action.spellLevel)
    case 'adjust':
      return adjust(character, action.pool, action.by)
    case 'fund':
      return fund(character, action.spellLevel)
    case 'burn':
      return burn(character, action.spellLevel)
    case 'restore-high-level-cast':
      return restoreHighLevelCast(character, action.spellLevel)
    case 'use-innate-sorcery':
      return changeInnateSorceryUses(character, -1)
    case 'restore-innate-sorcery':
      return changeInnateSorceryUses(character, 1)
    case 'short-rest':
      return shortRest(character)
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

// A cast and a burn both give up the spell level's cost, and its high-level cast.
function spendSpellLevel(character: Character, spellLevel: SpellLevel): Result {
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

function fund(character: Character, spellLevel: FundLevel): Result {
  if (!fundableSpellLevels(character.sorcererLevel).includes(spellLevel)) {
    return refuse('spell-level-not-fundable')
  }
  const points = CAST_COST[spellLevel]
  if (character.sorceryPoints < points) {
    return refuse('not-enough-sorcery-points')
  }
  // No clamp: funding may take spell points over-maximum (ADR 0003).
  return allow({
    ...character,
    spellPoints: character.spellPoints + points,
    sorceryPoints: character.sorceryPoints - points,
  })
}

// Sorcery points above the maximum are lost. The interface asks first, using
// burnOutcome (ADR 0003).
function burn(character: Character, spellLevel: SpellLevel): Result {
  if (sorceryPointMaximum(character.sorcererLevel) === 0) {
    return refuse('no-sorcery-points-yet')
  }
  const spent = spendSpellLevel(character, spellLevel)
  if (!spent.ok) return spent
  const { gained } = burnOutcome(character, spellLevel)
  return allow({
    ...spent.character,
    sorceryPoints: character.sorceryPoints + gained,
  })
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

function changeInnateSorceryUses(character: Character, by: 1 | -1): Result {
  const innateSorceryUses = character.innateSorceryUses + by
  if (innateSorceryUses < 0) return refuse('no-innate-sorcery-uses')
  if (innateSorceryUses > INNATE_SORCERY_USES) {
    return refuse('all-innate-sorcery-uses-left')
  }
  return allow({ ...character, innateSorceryUses })
}

function shortRest(character: Character): Result {
  const recovery = shortRestRecovery(character.sorcererLevel)
  if (recovery === 0) return refuse('no-short-rest-yet')
  if (character.shortRestUsed) return refuse('short-rest-used')
  return allow({
    ...character,
    sorceryPoints: Math.min(
      character.sorceryPoints + recovery,
      sorceryPointMaximum(character.sorcererLevel),
    ),
    shortRestUsed: true,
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
