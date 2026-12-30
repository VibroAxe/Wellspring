import {
  BY_SORCERER_LEVEL,
  CAST_COST,
  FUND_LEVELS,
  FUND_SORCERER_LEVEL,
  type FundLevel,
  HIGH_LEVELS,
  type HighLevel,
  INNATE_SORCERY_COST,
  INNATE_SORCERY_COST_SORCERER_LEVEL,
  INNATE_SORCERY_USES,
  MAX_SORCERER_LEVEL,
  SHORT_REST_SORCERER_LEVEL,
  SORCERY_POINTS_SORCERER_LEVEL,
  SPELL_LEVELS,
  type SpellLevel,
} from './tables'

export type Mode = 'standard' | 'wellspring'

/** Added to each pool's table value. Zero unless the player sets it. */
export interface MaximumBonus {
  spellPoints: number
  sorceryPoints: number
}

export interface HitPoints {
  maximum: number
  current: number
  /** Lost before the rest, and never healed or added together. */
  temporary: number
  /** How many were gained, while any are left. */
  temporaryMaximum: number
}

/** For the Lucky feat. */
export interface Luck {
  /** The number the player entered, or else a guess that follows the level. */
  maximum: number | 'guess'
  left: number
}

interface AnyCharacter {
  sorcererLevel: number
  maximumBonus: MaximumBonus
  usedHighLevelCasts: readonly HighLevel[]
  shortRestUsed: boolean
  innateSorceryUses: number
  /** Null until the player gives a maximum. */
  hitPoints: HitPoints | null
  /** Null unless the player tracks it, as only Wild Magic sorcerers have it. */
  tidesOfChaos: 'ready' | 'used' | null
  /** Null until the player gives a number. */
  luck: Luck | null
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
  | { type: 'use-tides-of-chaos' }
  | { type: 'set-tides-of-chaos'; tracked: boolean }
  | { type: 'use-luck' }
  /** Null stops tracking luck points. */
  | { type: 'set-luck'; maximum: Luck['maximum'] | null }
  | { type: 'short-rest' }
  | { type: 'long-rest' }
  | { type: 'set-level'; sorcererLevel: number }
  | { type: 'set-mode'; mode: Mode }
  | { type: 'set-maximum-bonus'; pool: keyof MaximumBonus; bonus: number }
  | { type: 'damage'; points: number }
  | { type: 'heal'; points: number }
  | { type: 'set-temporary-hit-points'; points: number }
  /** Null stops tracking hit points. */
  | { type: 'set-hit-point-maximum'; maximum: number | null }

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
  | 'no-tides-of-chaos'
  | 'tides-of-chaos-used'
  | 'no-luck'
  | 'no-luck-left'
  | 'invalid-luck'
  | 'no-short-rest-yet'
  | 'short-rest-used'
  | 'below-zero'
  | 'above-maximum'
  | 'invalid-sorcerer-level'
  | 'invalid-maximum-bonus'
  | 'invalid-hit-point-maximum'
  | 'invalid-amount'
  | 'no-hit-points'
  | 'not-in-this-mode'
  | 'already-in-this-mode'

export type Result =
  { ok: true; character: Character } | { ok: false; refusal: Refusal }

function rowFor(sorcererLevel: number) {
  const row = BY_SORCERER_LEVEL[sorcererLevel]
  if (!row) throw new RangeError(`No sorcerer level ${sorcererLevel}`)
  return row
}

const NO_BONUS: MaximumBonus = { spellPoints: 0, sorceryPoints: 0 }

/** What sizes a character's pools, apart from the tables. */
type PoolSize = Pick<AnyCharacter, 'sorcererLevel' | 'maximumBonus'>

const spellPointsWithBonus = ({ sorcererLevel, maximumBonus }: PoolSize) =>
  rowFor(sorcererLevel).spellPoints + maximumBonus.spellPoints

const sorceryPointsWithBonus = ({ sorcererLevel, maximumBonus }: PoolSize) =>
  (sorcererLevel >= SORCERY_POINTS_SORCERER_LEVEL ? sorcererLevel : 0) +
  maximumBonus.sorceryPoints

// A bonus may be negative, but a maximum may not.
export function spellPointMaximum(size: PoolSize): number {
  return Math.max(0, spellPointsWithBonus(size))
}

export function sorceryPointMaximum(size: PoolSize): number {
  return Math.max(0, sorceryPointsWithBonus(size))
}

export function wellspringMaximum(size: PoolSize): number {
  return Math.max(0, spellPointsWithBonus(size) + sorceryPointsWithBonus(size))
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

/** The sorcery points the next Innate Sorcery costs: none while a use is left,
    and null when it cannot be activated at all. */
export function innateSorceryCost(character: Character): number | null {
  if (character.innateSorceryUses > 0) return 0
  return character.sorcererLevel >= INNATE_SORCERY_COST_SORCERER_LEVEL
    ? INNATE_SORCERY_COST
    : null
}

/** The points a short rest returns: none before it is available. */
export function shortRestRecovery(sorcererLevel: number): number {
  return sorcererLevel >= SHORT_REST_SORCERER_LEVEL
    ? Math.floor(sorcererLevel / 2)
    : 0
}

/** A character with no maximum bonuses, as after a long rest. */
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
  return longRested(
    {
      sorcererLevel,
      maximumBonus: NO_BONUS,
      hitPoints: null,
      tidesOfChaos: null,
      luck: null,
    },
    mode,
  )
}

function longRested(
  {
    sorcererLevel,
    maximumBonus,
    hitPoints,
    tidesOfChaos,
    luck,
  }: PoolSize & Pick<AnyCharacter, 'hitPoints' | 'tidesOfChaos' | 'luck'>,
  mode: Mode,
): Character {
  const rested: AnyCharacter = {
    sorcererLevel,
    maximumBonus,
    usedHighLevelCasts: [],
    shortRestUsed: false,
    innateSorceryUses: INNATE_SORCERY_USES,
    hitPoints: hitPoints && {
      ...hitPoints,
      current: hitPoints.maximum,
      temporary: 0,
      temporaryMaximum: 0,
    },
    tidesOfChaos: tidesOfChaos && 'ready',
    luck: luck && { ...luck, left: luckMaximum({ sorcererLevel, luck }) },
  }
  if (mode === 'wellspring') {
    return { ...rested, mode, wellspring: wellspringMaximum(rested) }
  }
  return {
    ...rested,
    mode,
    spellPoints: spellPointMaximum(rested),
    sorceryPoints: sorceryPointMaximum(rested),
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
  return Math.max(0, character.spellPoints - spellPointMaximum(character))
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
  const room = sorceryPointMaximum(character) - character.sorceryPoints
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
      return cast(character, action.spellLevel)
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
      return activateInnateSorcery(character)
    case 'restore-innate-sorcery':
      return restoreInnateSorcery(character)
    case 'use-tides-of-chaos':
      return activateTidesOfChaos(character)
    case 'set-tides-of-chaos':
      return allow({
        ...character,
        tidesOfChaos: action.tracked ? 'ready' : null,
      })
    case 'use-luck':
      return spendLuck(character)
    case 'set-luck':
      return setLuck(character, action.maximum)
    case 'short-rest':
      return shortRest(character)
    case 'long-rest':
      return allow(longRested(character, character.mode))
    case 'set-level':
      return setLevel(character, action.sorcererLevel)
    case 'set-mode':
      return setMode(character, action.mode)
    case 'set-maximum-bonus':
      return setMaximumBonus(character, action.pool, action.bonus)
    case 'damage':
    case 'heal':
    case 'set-temporary-hit-points':
      return changeHitPoints(character, action.type, action.points)
    case 'set-hit-point-maximum':
      return setHitPointMaximum(character, action.maximum)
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

function cast(character: Character, spellLevel: SpellLevel): Result {
  const { tidesOfChaos } = character
  return spendSpellLevel(
    { ...character, tidesOfChaos: tidesOfChaos && 'ready' },
    spellLevel,
  )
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
  if (character.sorcererLevel < SORCERY_POINTS_SORCERER_LEVEL) {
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

function activateInnateSorcery(character: Character): Result {
  const cost = innateSorceryCost(character)
  if (cost === null) return refuse('no-innate-sorcery-uses')
  if (cost > 0) return spend(character, cost)
  const innateSorceryUses = character.innateSorceryUses - 1
  return allow({ ...character, innateSorceryUses })
}

function restoreInnateSorcery(character: Character): Result {
  const innateSorceryUses = character.innateSorceryUses + 1
  if (innateSorceryUses > INNATE_SORCERY_USES) {
    return refuse('all-innate-sorcery-uses-left')
  }
  return allow({ ...character, innateSorceryUses })
}

function activateTidesOfChaos(character: Character): Result {
  if (character.tidesOfChaos === null) return refuse('no-tides-of-chaos')
  if (character.tidesOfChaos === 'used') return refuse('tides-of-chaos-used')
  return allow({ ...character, tidesOfChaos: 'used' })
}

function spendLuck(character: Character): Result {
  const { luck } = character
  if (!luck) return refuse('no-luck')
  if (luck.left === 0) return refuse('no-luck-left')
  return allow({ ...character, luck: { ...luck, left: luck.left - 1 } })
}

function setLuck(
  character: Character,
  maximum: Luck['maximum'] | null,
): Result {
  if (maximum === null) return allow({ ...character, luck: null })
  if (maximum !== 'guess' && (!Number.isSafeInteger(maximum) || maximum < 1)) {
    return refuse('invalid-luck')
  }
  const left = character.luck?.left ?? 0
  return allow(followLuck({ ...character, luck: { maximum, left } }, character))
}

// Like the other maximums: growth is added, and a cut only caps what is left.
function followLuck(character: Character, before: Character): Character {
  if (!character.luck) return character
  const { maximum, left } = character.luck
  const most = luckMaximum(character)
  const growth = Math.max(0, most - luckMaximum(before))
  return {
    ...character,
    luck: { maximum, left: Math.min(most, left + growth) },
  }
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
        wellspringMaximum(rested),
      ),
    })
  }
  return allow({
    ...rested,
    sorceryPoints: Math.min(
      rested.sorceryPoints + recovery,
      sorceryPointMaximum(rested),
    ),
  })
}

function adjust(character: Character, pool: Pool, by: number): Result {
  if (character.mode === 'wellspring') {
    if (pool !== 'wellspring') return refuse('not-in-this-mode')
    const wellspring = character.wellspring + by
    return (
      outOfBounds(wellspring, wellspringMaximum(character)) ??
      allow({ ...character, wellspring })
    )
  }
  if (pool === 'wellspring') return refuse('not-in-this-mode')
  const value = character[pool] + by
  // Spell points have no upper bound: they may go over-maximum (ADR 0003).
  const maximum =
    pool === 'spellPoints' ? Infinity : sorceryPointMaximum(character)
  return outOfBounds(value, maximum) ?? allow({ ...character, [pool]: value })
}

function outOfBounds(value: number, maximum: number): Result | undefined {
  if (value < 0) return refuse('below-zero')
  if (value > maximum) return refuse('above-maximum')
}

function changeHitPoints(
  character: Character,
  change: 'damage' | 'heal' | 'set-temporary-hit-points',
  points: number,
): Result {
  const { hitPoints } = character
  if (!hitPoints) return refuse('no-hit-points')
  if (!Number.isSafeInteger(points) || points < 1) {
    return refuse('invalid-amount')
  }
  const { maximum, current, temporary, temporaryMaximum } = hitPoints
  const to = (changed: Partial<HitPoints>) =>
    allow({ ...character, hitPoints: { ...hitPoints, ...changed } })
  switch (change) {
    case 'damage': {
      if (current + temporary === 0) return refuse('below-zero')
      const absorbed = Math.min(temporary, points)
      const left = temporary - absorbed
      return to({
        temporary: left,
        temporaryMaximum: left > 0 ? temporaryMaximum : 0,
        current: Math.max(0, current - (points - absorbed)),
      })
    }
    case 'heal':
      if (current === maximum) return refuse('above-maximum')
      return to({ current: Math.min(maximum, current + points) })
    case 'set-temporary-hit-points':
      return to({ temporary: points, temporaryMaximum: points })
  }
}

const NO_HIT_POINTS: HitPoints = {
  maximum: 0,
  current: 0,
  temporary: 0,
  temporaryMaximum: 0,
}

// As for the pools, growth is added to the current value (ADR 0010).
function setHitPointMaximum(
  character: Character,
  maximum: number | null,
): Result {
  if (maximum === null) return allow({ ...character, hitPoints: null })
  if (!Number.isSafeInteger(maximum) || maximum < 1) {
    return refuse('invalid-hit-point-maximum')
  }
  const before = character.hitPoints ?? NO_HIT_POINTS
  const growth = Math.max(0, maximum - before.maximum)
  const current = Math.min(maximum, before.current + growth)
  return allow({ ...character, hitPoints: { ...before, maximum, current } })
}

function setLevel(character: Character, sorcererLevel: number): Result {
  if (
    !Number.isInteger(sorcererLevel) ||
    sorcererLevel < 1 ||
    sorcererLevel > MAX_SORCERER_LEVEL
  ) {
    return refuse('invalid-sorcerer-level')
  }
  return allow(followLuck(resize(character, { sorcererLevel }), character))
}

function setMaximumBonus(
  character: Character,
  pool: keyof MaximumBonus,
  bonus: number,
): Result {
  if (!Number.isSafeInteger(bonus)) return refuse('invalid-maximum-bonus')
  const maximumBonus = { ...character.maximumBonus, [pool]: bonus }
  return allow(resize(character, { maximumBonus }))
}

// Not a rest: it only adds the growth in each maximum to the current value, and
// never takes a pool below zero (ADR 0010).
function resize(character: Character, change: Partial<PoolSize>): Character {
  const resized = { ...character, ...change }
  const follow = (current: number, maximum: (size: PoolSize) => number) =>
    Math.max(0, current + maximum(resized) - maximum(character))
  if (resized.mode === 'wellspring') {
    return {
      ...resized,
      wellspring: follow(resized.wellspring, wellspringMaximum),
    }
  }
  return {
    ...resized,
    spellPoints: follow(resized.spellPoints, spellPointMaximum),
    sorceryPoints: follow(resized.sorceryPoints, sorceryPointMaximum),
  }
}

// Changing mode resets the character as a long rest would (ADR 0001).
function setMode(character: Character, mode: Mode): Result {
  if (mode === character.mode) return refuse('already-in-this-mode')
  return allow(longRested(character, mode))
}

/** The difficulty of the save to keep concentrating after a hit. Temporary hit
    points make no difference, so it takes the whole of the damage. */
export function concentrationDifficulty(damage: number): number {
  return Math.min(30, Math.max(10, Math.floor(damage / 2)))
}

/** Whether an action, once allowed, calls for a roll for a Wild Magic Surge:
    a cast that brings Tides of Chaos back. */
export function callsForSurge(action: Action, before: Character): boolean {
  return action.type === 'cast' && before.tidesOfChaos === 'used'
}

/** The luck points after a long rest, or zero without luck. */
export function luckMaximum(
  character: Pick<AnyCharacter, 'sorcererLevel' | 'luck'>,
): number {
  if (!character.luck) return 0
  const { maximum } = character.luck
  return maximum === 'guess'
    ? guessLuckMaximum(character.sorcererLevel)
    : maximum
}

/** The proficiency bonus at the sorcerer level, which is how many luck points a
    character has unless other classes raise it. */
export function guessLuckMaximum(sorcererLevel: number): number {
  return 2 + Math.floor((sorcererLevel - 1) / 4)
}
