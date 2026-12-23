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

export type Mode = 'standard' | 'wellspring'

interface AnyCharacter {
  sorcererLevel: number
  usedHighLevelCasts: readonly HighLevel[]
  shortRestUsed: boolean
  innateSorceryUses: number
}

export interface StandardCharacter extends AnyCharacter {
  mode: 'standard'
  spellPoints: number
  sorceryPoints: number
}

/** Holds one number, not two freely converted pools (ADR 0002). */
export interface WellspringCharacter extends AnyCharacter {
  mode: 'wellspring'
  wellspring: number
}

export type Character = StandardCharacter | WellspringCharacter

export type Pool = 'spellPoints' | 'sorceryPoints' | 'wellspring'

export type Action =
  | { type: 'cast'; spellLevel: SpellLevel }
  | { type: 'adjust'; pool: Pool; by: number }
  | { type: 'spend'; points: number }
  | { type: 'fund'; spellLevel: FundLevel }
  | { type: 'burn'; spellLevel: SpellLevel }
  | { type: 'restore-high-level-cast'; spellLevel: HighLevel }
  | { type: 'use-innate-sorcery' }
  | { type: 'restore-innate-sorcery' }
  | { type: 'short-rest' }
  | { type: 'long-rest' }
  | { type: 'set-level'; sorcererLevel: number }
  | { type: 'set-mode'; mode: Mode }

export type Refusal =
  | 'spell-level-not-castable'
  | 'not-enough-spell-points'
  | 'not-enough-wellspring-points'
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
  | 'not-in-this-mode'
  | 'already-in-this-mode'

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

export function wellspringMaximum(sorcererLevel: number): number {
  return spellPointMaximum(sorcererLevel) + sorceryPointMaximum(sorcererLevel)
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
export function newCharacter(
  sorcererLevel: number,
  mode?: 'standard',
): StandardCharacter
export function newCharacter(
  sorcererLevel: number,
  mode: 'wellspring',
): WellspringCharacter
export function newCharacter(sorcererLevel: number, mode: Mode): Character
export function newCharacter(
  sorcererLevel: number,
  mode: Mode = 'standard',
): Character {
  const rested: AnyCharacter = {
    sorcererLevel,
    usedHighLevelCasts: [],
    shortRestUsed: false,
    innateSorceryUses: INNATE_SORCERY_USES,
  }
  if (mode === 'wellspring') {
    return { ...rested, mode, wellspring: wellspringMaximum(sorcererLevel) }
  }
  return {
    ...rested,
    mode,
    spellPoints: spellPointMaximum(sorcererLevel),
    sorceryPoints: sorceryPointMaximum(sorcererLevel),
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
  if (character.mode === 'wellspring') return 0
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
  character: StandardCharacter,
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
    case 'spend':
      return spend(character, action.points)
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
      return allow(newCharacter(character.sorcererLevel, character.mode))
    case 'set-level':
      return setLevel(character, action.sorcererLevel)
    case 'set-mode':
      return setMode(character, action.mode)
  }
}

function allow(character: Character): Result {
  return { ok: true, character }
}

function refuse(refusal: Refusal): Result {
  return { ok: false, refusal }
}

function payFromWellspring(
  character: WellspringCharacter,
  points: number,
): Result {
  const wellspring = character.wellspring - points
  if (wellspring < 0) return refuse('not-enough-wellspring-points')
  return allow({ ...character, wellspring })
}

function paySpellPoints(character: StandardCharacter, points: number): Result {
  const spellPoints = character.spellPoints - points
  if (spellPoints < 0) return refuse('not-enough-spell-points')
  return allow({ ...character, spellPoints })
}

function paySorceryPoints(
  character: StandardCharacter,
  points: number,
): Result {
  const sorceryPoints = character.sorceryPoints - points
  if (sorceryPoints < 0) return refuse('not-enough-sorcery-points')
  return allow({ ...character, sorceryPoints })
}

/** Pays a sorcery point cost, such as Metamagic. */
function spend(character: Character, points: number): Result {
  return character.mode === 'wellspring'
    ? payFromWellspring(character, points)
    : paySorceryPoints(character, points)
}

// A cast and a burn both give up the spell level's cost, and its high-level cast.
function spendSpellLevel(character: Character, spellLevel: SpellLevel): Result {
  if (!castableSpellLevels(character.sorcererLevel).includes(spellLevel)) {
    return refuse('spell-level-not-castable')
  }
  if (isHighLevelCastUsed(character, spellLevel)) {
    return refuse('high-level-cast-used')
  }
  const cost = CAST_COST[spellLevel]
  const paid =
    character.mode === 'wellspring'
      ? payFromWellspring(character, cost)
      : paySpellPoints(character, cost)
  if (!paid.ok || !isHighLevel(spellLevel)) return paid
  return allow({
    ...paid.character,
    usedHighLevelCasts: [...character.usedHighLevelCasts, spellLevel],
  })
}

function fund(character: Character, spellLevel: FundLevel): Result {
  if (character.mode !== 'standard') return refuse('not-in-this-mode')
  if (!fundableSpellLevels(character.sorcererLevel).includes(spellLevel)) {
    return refuse('spell-level-not-fundable')
  }
  const points = CAST_COST[spellLevel]
  // No clamp: funding may take spell points over-maximum (ADR 0003).
  return paySorceryPoints(
    { ...character, spellPoints: character.spellPoints + points },
    points,
  )
}

// Sorcery points above the maximum are lost. The interface asks first, using
// burnOutcome (ADR 0003).
function burn(character: Character, spellLevel: SpellLevel): Result {
  if (character.mode !== 'standard') return refuse('not-in-this-mode')
  if (sorceryPointMaximum(character.sorcererLevel) === 0) {
    return refuse('no-sorcery-points-yet')
  }
  const { gained } = burnOutcome(character, spellLevel)
  return spendSpellLevel(
    { ...character, sorceryPoints: character.sorceryPoints + gained },
    spellLevel,
  )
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
  const rested = { ...character, shortRestUsed: true }
  if (rested.mode === 'wellspring') {
    return allow({
      ...rested,
      wellspring: Math.min(
        rested.wellspring + recovery,
        wellspringMaximum(rested.sorcererLevel),
      ),
    })
  }
  return allow({
    ...rested,
    sorceryPoints: Math.min(
      rested.sorceryPoints + recovery,
      sorceryPointMaximum(rested.sorcererLevel),
    ),
  })
}

function adjust(character: Character, pool: Pool, by: number): Result {
  const { sorcererLevel } = character
  if (character.mode === 'wellspring') {
    if (pool !== 'wellspring') return refuse('not-in-this-mode')
    const wellspring = character.wellspring + by
    return (
      outOfBounds(wellspring, wellspringMaximum(sorcererLevel)) ??
      allow({ ...character, wellspring })
    )
  }
  if (pool === 'wellspring') return refuse('not-in-this-mode')
  const value = character[pool] + by
  // Spell points have no upper bound: they may go over-maximum (ADR 0003).
  const maximum =
    pool === 'spellPoints' ? Infinity : sorceryPointMaximum(sorcererLevel)
  return outOfBounds(value, maximum) ?? allow({ ...character, [pool]: value })
}

function outOfBounds(value: number, maximum: number): Result | undefined {
  if (value < 0) return refuse('below-zero')
  if (value > maximum) return refuse('above-maximum')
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
  if (character.mode === 'wellspring') {
    return allow({
      ...character,
      sorcererLevel,
      wellspring: follow(character.wellspring, wellspringMaximum),
    })
  }
  return allow({
    ...character,
    sorcererLevel,
    spellPoints: follow(character.spellPoints, spellPointMaximum),
    sorceryPoints: follow(character.sorceryPoints, sorceryPointMaximum),
  })
}

// Changing mode resets the character as a long rest would (ADR 0001).
function setMode(character: Character, mode: Mode): Result {
  if (mode === character.mode) return refuse('already-in-this-mode')
  return allow(newCharacter(character.sorcererLevel, mode))
}
