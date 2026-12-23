// The tables in docs/rules-reference.md. Change them there first.

export const SPELL_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const
export type SpellLevel = (typeof SPELL_LEVELS)[number]

/** The spell levels that funding can pay for. */
export const FUND_LEVELS = [1, 2, 3, 4, 5] as const
export type FundLevel = (typeof FUND_LEVELS)[number]

/** Castable once each per long rest. */
export const HIGH_LEVELS = [6, 7, 8, 9] as const
export type HighLevel = (typeof HIGH_LEVELS)[number]

export const INNATE_SORCERY_USES = 2
/** What another activation costs once the uses are gone, and from when. */
export const INNATE_SORCERY_COST = 2
export const INNATE_SORCERY_COST_SORCERER_LEVEL = 7

export const SORCERY_POINTS_SORCERER_LEVEL = 2

export const SHORT_REST_SORCERER_LEVEL = 5

export const MAX_SORCERER_LEVEL = 20

interface SorcererLevelRow {
  spellPoints: number
  highestSpellLevel: SpellLevel
}

export const BY_SORCERER_LEVEL: Readonly<Record<number, SorcererLevelRow>> = {
  1: { spellPoints: 4, highestSpellLevel: 1 },
  2: { spellPoints: 6, highestSpellLevel: 1 },
  3: { spellPoints: 14, highestSpellLevel: 2 },
  4: { spellPoints: 17, highestSpellLevel: 2 },
  5: { spellPoints: 27, highestSpellLevel: 3 },
  6: { spellPoints: 32, highestSpellLevel: 3 },
  7: { spellPoints: 38, highestSpellLevel: 4 },
  8: { spellPoints: 44, highestSpellLevel: 4 },
  9: { spellPoints: 57, highestSpellLevel: 5 },
  10: { spellPoints: 64, highestSpellLevel: 5 },
  11: { spellPoints: 73, highestSpellLevel: 6 },
  12: { spellPoints: 73, highestSpellLevel: 6 },
  13: { spellPoints: 83, highestSpellLevel: 7 },
  14: { spellPoints: 83, highestSpellLevel: 7 },
  15: { spellPoints: 94, highestSpellLevel: 8 },
  16: { spellPoints: 94, highestSpellLevel: 8 },
  17: { spellPoints: 107, highestSpellLevel: 9 },
  18: { spellPoints: 114, highestSpellLevel: 9 },
  19: { spellPoints: 123, highestSpellLevel: 9 },
  20: { spellPoints: 133, highestSpellLevel: 9 },
}

export const CAST_COST: Readonly<Record<SpellLevel, number>> = {
  1: 2,
  2: 3,
  3: 5,
  4: 6,
  5: 7,
  6: 9,
  7: 10,
  8: 11,
  9: 13,
}

/** Funding moves CAST_COST points; this is the sorcerer level it needs. */
export const FUND_SORCERER_LEVEL: Readonly<Record<FundLevel, number>> = {
  1: 2,
  2: 3,
  3: 5,
  4: 7,
  5: 9,
}
