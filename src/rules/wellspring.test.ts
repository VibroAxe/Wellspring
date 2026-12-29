import { describe, expect, test } from 'vitest'
import {
  type Action,
  type Character,
  newCharacter,
  overMaximum,
  type Refusal,
  transition,
  type WellspringCharacter,
  wellspringMaximum,
} from './rules'

// Expected values are written out from docs/rules-reference.md, not imported.
const MAXIMUMS = [
  // [sorcerer level, spell point maximum + sorcery point maximum]
  [1, 4],
  [2, 8],
  [3, 17],
  [4, 21],
  [5, 32],
  [6, 38],
  [7, 45],
  [8, 52],
  [9, 66],
  [10, 74],
  [11, 84],
  [12, 85],
  [13, 96],
  [14, 97],
  [15, 109],
  [16, 110],
  [17, 124],
  [18, 132],
  [19, 142],
  [20, 153],
] as const

const fresh = (level: number) => newCharacter(level, 'wellspring')

/** Applies an action that must be allowed and leave a Wellspring mode character. */
function apply(character: Character, action: Action): WellspringCharacter {
  const result = transition(character, action)
  if (!result.ok) throw new Error(`refused: ${result.refusal}`)
  if (result.character.mode !== 'wellspring') throw new Error('changed mode')
  return result.character
}

function refusal(character: Character, action: Action): Refusal | undefined {
  const result = transition(character, action)
  return result.ok ? undefined : result.refusal
}

test.each(MAXIMUMS)(
  'at sorcerer level %i the Wellspring maximum is %i',
  (level, maximum) => {
    expect(wellspringMaximum(fresh(level))).toBe(maximum)
    expect(fresh(level)).toEqual({
      mode: 'wellspring',
      sorcererLevel: level,
      maximumBonus: { spellPoints: 0, sorceryPoints: 0 },
      wellspring: maximum,
      usedHighLevelCasts: [],
      shortRestUsed: false,
      innateSorceryUses: 2,
      hitPoints: null,
      tidesOfChaos: null,
      luck: null,
    })
  },
)

describe('cast', () => {
  test.each([
    [1, 2],
    [2, 3],
    [3, 5],
    [4, 6],
    [5, 7],
    [6, 9],
    [7, 10],
    [8, 11],
    [9, 13],
  ] as const)(
    'level %i spends %i points from the Wellspring',
    (spellLevel, cost) => {
      expect(apply(fresh(20), { type: 'cast', spellLevel }).wellspring).toBe(
        153 - cost,
      )
      const short = { ...fresh(20), wellspring: cost - 1 }
      expect(refusal(short, { type: 'cast', spellLevel })).toBe(
        'not-enough-wellspring-points',
      )
    },
  )

  test('can spend points that would have been sorcery points', () => {
    // Level 3 has 14 spell points, enough for seven 1st-level casts, not eight.
    let character = fresh(3)
    for (let i = 0; i < 8; i++) {
      character = apply(character, { type: 'cast', spellLevel: 1 })
    }
    expect(character.wellspring).toBe(1)
  })

  test.each([6, 7, 8, 9] as const)(
    'level %i is once per long rest',
    (spellLevel) => {
      const used = apply(fresh(20), { type: 'cast', spellLevel })
      expect(refusal(used, { type: 'cast', spellLevel })).toBe(
        'high-level-cast-used',
      )
      const rested = apply(used, { type: 'long-rest' })
      expect(refusal(rested, { type: 'cast', spellLevel })).toBeUndefined()
    },
  )

  test('is refused above the highest castable spell level', () => {
    expect(refusal(fresh(5), { type: 'cast', spellLevel: 4 })).toBe(
      'spell-level-not-castable',
    )
  })
})

describe('spend', () => {
  test.each([1, 2, 3])('takes %i from the Wellspring', (points) => {
    expect(apply(fresh(5), { type: 'spend', points })).toEqual({
      ...fresh(5),
      wellspring: 32 - points,
    })
    const exact = { ...fresh(5), wellspring: points }
    expect(apply(exact, { type: 'spend', points }).wellspring).toBe(0)
    const short = { ...fresh(5), wellspring: points - 1 }
    expect(refusal(short, { type: 'spend', points })).toBe(
      'not-enough-wellspring-points',
    )
  })

  test('takes sorcery points in Standard mode', () => {
    const standard = newCharacter(5)
    expect(transition(standard, { type: 'spend', points: 2 })).toEqual({
      ok: true,
      character: { ...standard, sorceryPoints: 3 },
    })
    expect(refusal(standard, { type: 'spend', points: 6 })).toBe(
      'not-enough-sorcery-points',
    )
  })
})

describe('adjust', () => {
  test('stays between zero and the maximum', () => {
    const spent = { ...fresh(5), wellspring: 10 }
    const adjust = (by: number) =>
      ({ type: 'adjust', pool: 'wellspring', by }) as const
    expect(apply(spent, adjust(1)).wellspring).toBe(11)
    expect(apply(spent, adjust(-1)).wellspring).toBe(9)
    expect(refusal(fresh(5), adjust(1))).toBe('above-maximum')
    expect(refusal({ ...spent, wellspring: 0 }, adjust(-1))).toBe('below-zero')
  })
})

test('there is no fund, burn or over-maximum', () => {
  const character = { ...fresh(20), wellspring: 50 }
  const elsewhere = 'not-in-this-mode'
  expect(refusal(character, { type: 'fund', spellLevel: 1 })).toBe(elsewhere)
  expect(refusal(character, { type: 'burn', spellLevel: 1 })).toBe(elsewhere)
  expect(overMaximum(fresh(20))).toBe(0)
})

test('each mode refuses to adjust the other mode’s pools', () => {
  for (const pool of ['spellPoints', 'sorceryPoints'] as const) {
    expect(refusal(fresh(5), { type: 'adjust', pool, by: -1 })).toBe(
      'not-in-this-mode',
    )
  }
  expect(
    refusal(newCharacter(5), { type: 'adjust', pool: 'wellspring', by: -1 }),
  ).toBe('not-in-this-mode')
})

describe('short rest', () => {
  test.each([
    [5, 2],
    [9, 4],
    [20, 10],
  ])(
    'at sorcerer level %i restores %i points, once per long rest',
    (level, recovered) => {
      const empty = { ...fresh(level), wellspring: 0 }
      const rested = apply(empty, { type: 'short-rest' })
      expect(rested).toEqual({
        ...empty,
        wellspring: recovered,
        shortRestUsed: true,
      })
      expect(refusal(rested, { type: 'short-rest' })).toBe('short-rest-used')
      expect(apply(rested, { type: 'long-rest' })).toEqual(fresh(level))
    },
  )

  test('is capped at the Wellspring maximum', () => {
    const nearlyFull = { ...fresh(20), wellspring: 150 }
    expect(apply(nearlyFull, { type: 'short-rest' }).wellspring).toBe(153)
  })

  test('is refused below sorcerer level 5', () => {
    expect(refusal(fresh(4), { type: 'short-rest' })).toBe('no-short-rest-yet')
  })
})

describe('changing sorcerer level', () => {
  const setLevel = (sorcererLevel: number) =>
    ({ type: 'set-level', sorcererLevel }) as const

  test('raising it adds the growth in both maximums', () => {
    const spent = { ...fresh(4), wellspring: 6 }
    expect(apply(spent, setLevel(5)).wellspring).toBe(17)
  })

  test('lowering it subtracts the difference, never below zero', () => {
    expect(apply({ ...fresh(5), wellspring: 20 }, setLevel(4)).wellspring).toBe(
      9,
    )
    expect(apply({ ...fresh(5), wellspring: 3 }, setLevel(4)).wellspring).toBe(
      0,
    )
  })
})

describe('changing mode', () => {
  const used = {
    usedHighLevelCasts: [6],
    shortRestUsed: true,
    innateSorceryUses: 0,
  } as const

  test('to Wellspring mode gives a fresh long-rested state', () => {
    const spent = { ...newCharacter(11), spellPoints: 1, ...used }
    expect(apply(spent, { type: 'set-mode', mode: 'wellspring' })).toEqual(
      fresh(11),
    )
  })

  test('to Standard mode gives a fresh long-rested state', () => {
    const spent = { ...fresh(11), wellspring: 1, ...used }
    expect(transition(spent, { type: 'set-mode', mode: 'standard' })).toEqual({
      ok: true,
      character: newCharacter(11),
    })
  })

  test('to the same mode is refused, so it cannot stand in for a long rest', () => {
    expect(refusal(fresh(5), { type: 'set-mode', mode: 'wellspring' })).toBe(
      'already-in-this-mode',
    )
  })
})

test('Innate Sorcery costs 2 Wellspring points once both uses are gone', () => {
  const noneLeft = { ...fresh(7), innateSorceryUses: 0 }
  expect(apply(noneLeft, { type: 'use-innate-sorcery' })).toEqual({
    ...noneLeft,
    wellspring: noneLeft.wellspring - 2,
  })
  expect(
    transition({ ...noneLeft, wellspring: 1 }, { type: 'use-innate-sorcery' }),
  ).toEqual({ ok: false, refusal: 'not-enough-wellspring-points' })
})
