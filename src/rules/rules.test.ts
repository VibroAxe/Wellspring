import { describe, expect, test } from 'vitest'
import {
  innateSorceryCost,
  burnOutcome,
  castableSpellLevels,
  fundableSpellLevels,
  overMaximum,
  shortRestRecovery,
  type Character,
  type Action,
  newCharacter,
  type Refusal,
  type StandardCharacter,
  sorceryPointMaximum,
  spellPointMaximum,
  transition,
} from './rules'
import { CAST_COST, SPELL_LEVELS } from './tables'

// Expected values are written out from docs/rules-reference.md, not imported.
const BY_SORCERER_LEVEL = [
  // [sorcerer level, spell points, sorcery points, highest spell level]
  [1, 4, 0, 1],
  [2, 6, 2, 1],
  [3, 14, 3, 2],
  [4, 17, 4, 2],
  [5, 27, 5, 3],
  [6, 32, 6, 3],
  [7, 38, 7, 4],
  [8, 44, 8, 4],
  [9, 57, 9, 5],
  [10, 64, 10, 5],
  [11, 73, 11, 6],
  [12, 73, 12, 6],
  [13, 83, 13, 7],
  [14, 83, 14, 7],
  [15, 94, 15, 8],
  [16, 94, 16, 8],
  [17, 107, 17, 9],
  [18, 114, 18, 9],
  [19, 123, 19, 9],
  [20, 133, 20, 9],
] as const

const COSTS = [
  [1, 2],
  [2, 3],
  [3, 5],
  [4, 6],
  [5, 7],
  [6, 9],
  [7, 10],
  [8, 11],
  [9, 13],
] as const

/** Applies an action that must be allowed and leave a Standard mode character. */
function apply(character: Character, action: Action): StandardCharacter {
  const result = transition(character, action)
  if (!result.ok) throw new Error(`refused: ${result.refusal}`)
  if (result.character.mode !== 'standard') throw new Error('changed mode')
  return result.character
}

function refusal(character: Character, action: Action): Refusal | undefined {
  const result = transition(character, action)
  return result.ok ? undefined : result.refusal
}

describe('sorcerer level sizes the pools', () => {
  test.each(BY_SORCERER_LEVEL)(
    'level %i: %i spell points, %i sorcery points, highest spell level %i',
    (level, spellPoints, sorceryPoints, highest) => {
      expect(spellPointMaximum(newCharacter(level))).toBe(spellPoints)
      expect(sorceryPointMaximum(newCharacter(level))).toBe(sorceryPoints)
      expect(castableSpellLevels(level)).toEqual(
        [1, 2, 3, 4, 5, 6, 7, 8, 9].slice(0, highest),
      )
      expect(newCharacter(level)).toEqual({
        mode: 'standard',
        sorcererLevel: level,
        maximumBonus: { spellPoints: 0, sorceryPoints: 0 },
        spellPoints,
        sorceryPoints,
        usedHighLevelCasts: [],
        shortRestUsed: false,
        innateSorceryUses: 2,
        hitPoints: null,
        tidesOfChaos: null,
        luck: null,
      })
    },
  )
})

describe('cast', () => {
  test.each(COSTS)('level %i spends %i spell points', (spellLevel, cost) => {
    expect(CAST_COST[spellLevel]).toBe(cost)
    expect(apply(newCharacter(20), { type: 'cast', spellLevel })).toMatchObject(
      {
        sorcererLevel: 20,
        spellPoints: 133 - cost,
        sorceryPoints: 20,
      },
    )
  })

  test.each(COSTS)(
    'level %i is allowed with exactly %i spell points and refused with one fewer',
    (spellLevel, cost) => {
      const exact = { ...newCharacter(20), spellPoints: cost }
      expect(apply(exact, { type: 'cast', spellLevel }).spellPoints).toBe(0)
      const short = { ...exact, spellPoints: cost - 1 }
      expect(refusal(short, { type: 'cast', spellLevel })).toBe(
        'not-enough-spell-points',
      )
    },
  )

  test.each(BY_SORCERER_LEVEL)(
    'at sorcerer level %i, only castable spell levels are allowed',
    (level, _spellPoints, _sorceryPoints, highest) => {
      // Plenty of points, so only the highest spell level can cause a refusal.
      const character = { ...newCharacter(level), spellPoints: 200 }
      for (const spellLevel of SPELL_LEVELS) {
        expect(refusal(character, { type: 'cast', spellLevel })).toBe(
          spellLevel <= highest ? undefined : 'spell-level-not-castable',
        )
      }
    },
  )
})

describe('high-level casts', () => {
  test.each([
    [11, [6]],
    [13, [6, 7]],
    [15, [6, 7, 8]],
    [17, [6, 7, 8, 9]],
    [20, [6, 7, 8, 9]],
  ] as const)(
    'at sorcerer level %i, each of %j can be cast once per long rest',
    (level, highLevels) => {
      let character = newCharacter(level)
      for (const spellLevel of highLevels) {
        character = apply(character, { type: 'cast', spellLevel })
        // Plenty of points, so only the limit can cause the refusal.
        const rich = { ...character, spellPoints: 200 }
        expect(refusal(rich, { type: 'cast', spellLevel })).toBe(
          'high-level-cast-used',
        )
      }
      expect(character.usedHighLevelCasts).toEqual(highLevels)

      const rested = apply(character, { type: 'long-rest' })
      expect(rested).toEqual(newCharacter(level))
      for (const spellLevel of highLevels) {
        expect(refusal(rested, { type: 'cast', spellLevel })).toBeUndefined()
      }
    },
  )

  test('using one leaves the others available', () => {
    const used = apply(newCharacter(20), { type: 'cast', spellLevel: 7 })
    for (const spellLevel of [6, 8, 9] as const) {
      expect(refusal(used, { type: 'cast', spellLevel })).toBeUndefined()
    }
  })

  test.each([1, 2, 3, 4, 5] as const)(
    'level %i can be cast repeatedly',
    (spellLevel) => {
      const once = apply(newCharacter(20), { type: 'cast', spellLevel })
      const twice = apply(once, { type: 'cast', spellLevel })
      expect(twice.usedHighLevelCasts).toEqual([])
    },
  )

  test('a cast refused for lack of points does not use the high-level cast', () => {
    const poor = { ...newCharacter(11), spellPoints: 8 }
    expect(refusal(poor, { type: 'cast', spellLevel: 6 })).toBe(
      'not-enough-spell-points',
    )
    expect(poor.usedHighLevelCasts).toEqual([])
  })

  test('restoring one by hand allows it again without returning points', () => {
    const used = apply(newCharacter(13), { type: 'cast', spellLevel: 6 })
    const both = apply(used, { type: 'cast', spellLevel: 7 })
    const restored = apply(both, {
      type: 'restore-high-level-cast',
      spellLevel: 6,
    })
    expect(restored).toEqual({ ...both, usedHighLevelCasts: [7] })
    expect(refusal(restored, { type: 'cast', spellLevel: 6 })).toBeUndefined()
  })

  test('refuses to restore one that has not been used', () => {
    expect(
      refusal(newCharacter(11), {
        type: 'restore-high-level-cast',
        spellLevel: 6,
      }),
    ).toBe('high-level-cast-not-used')
  })

  test('a level up leaves used ones used and makes the new one available', () => {
    const used = apply(newCharacter(12), { type: 'cast', spellLevel: 6 })
    const levelled = apply(used, { type: 'set-level', sorcererLevel: 13 })
    expect(levelled.usedHighLevelCasts).toEqual([6])
    expect(refusal(levelled, { type: 'cast', spellLevel: 7 })).toBeUndefined()
  })
})

describe('fund', () => {
  const FUND = [
    // [pays for, points moved, sorcerer level needed]
    [1, 2, 2],
    [2, 3, 3],
    [3, 5, 5],
    [4, 6, 7],
    [5, 7, 9],
  ] as const

  test.each(FUND)(
    'for level %i moves %i points, from sorcerer level %i',
    (spellLevel, points, levelNeeded) => {
      const character = {
        ...newCharacter(levelNeeded),
        spellPoints: 0,
        sorceryPoints: points,
      }
      expect(apply(character, { type: 'fund', spellLevel })).toEqual({
        ...character,
        spellPoints: points,
        sorceryPoints: 0,
      })
      expect(
        refusal(
          { ...character, sorceryPoints: points - 1 },
          { type: 'fund', spellLevel },
        ),
      ).toBe('not-enough-sorcery-points')

      // Plenty of points, so only the sorcerer level can cause the refusal.
      const tooLow = { ...newCharacter(levelNeeded - 1), sorceryPoints: 50 }
      expect(refusal(tooLow, { type: 'fund', spellLevel })).toBe(
        'spell-level-not-fundable',
      )
      expect(fundableSpellLevels(levelNeeded)).toContain(spellLevel)
      expect(fundableSpellLevels(levelNeeded - 1)).not.toContain(spellLevel)
    },
  )

  test('never covers 6th level or above', () => {
    expect(fundableSpellLevels(20)).toEqual([1, 2, 3, 4, 5])
  })

  test('can go over-maximum, and a long rest loses the surplus', () => {
    expect(overMaximum(newCharacter(5))).toBe(0)
    const funded = apply(newCharacter(5), { type: 'fund', spellLevel: 2 })
    expect(funded.spellPoints).toBe(30)
    expect(overMaximum(funded)).toBe(3)
    expect(apply(funded, { type: 'long-rest' })).toEqual(newCharacter(5))
  })
})

describe('burn', () => {
  const BURN = [
    // [level burned, spell points spent, sorcery points gained]
    [1, 2, 1],
    [2, 3, 2],
    [3, 5, 3],
    [4, 6, 4],
    [5, 7, 5],
    [6, 9, 6],
    [7, 10, 7],
    [8, 11, 8],
    [9, 13, 9],
  ] as const
  const empty = { ...newCharacter(20), sorceryPoints: 0 }

  test.each(BURN)(
    'level %i spends %i spell points for %i sorcery points',
    (spellLevel, cost, gained) => {
      expect(burnOutcome(empty, spellLevel)).toEqual({
        cost,
        gained,
        lost: 0,
        usesHighLevelCast: spellLevel >= 6,
      })
      expect(apply(empty, { type: 'burn', spellLevel })).toEqual({
        ...empty,
        spellPoints: 133 - cost,
        sorceryPoints: gained,
        usedHighLevelCasts: spellLevel >= 6 ? [spellLevel] : [],
      })
      expect(
        refusal(
          { ...empty, spellPoints: cost - 1 },
          { type: 'burn', spellLevel },
        ),
      ).toBe('not-enough-spell-points')
    },
  )

  test('loses sorcery points above the maximum and reports how many', () => {
    const nearlyFull = { ...newCharacter(5), sorceryPoints: 4 }
    expect(burnOutcome(nearlyFull, 3)).toMatchObject({ gained: 1, lost: 2 })
    expect(apply(nearlyFull, { type: 'burn', spellLevel: 3 })).toMatchObject({
      spellPoints: 22,
      sorceryPoints: 5,
    })
  })

  test('loses nothing when it exactly reaches the maximum', () => {
    const character = { ...newCharacter(5), sorceryPoints: 2 }
    expect(burnOutcome(character, 3)).toMatchObject({ gained: 3, lost: 0 })
  })

  test('at the maximum, every sorcery point is lost', () => {
    expect(burnOutcome(newCharacter(5), 1)).toMatchObject({
      gained: 0,
      lost: 1,
    })
  })

  test('is refused above the highest castable spell level', () => {
    const character = { ...newCharacter(5), sorceryPoints: 0 }
    expect(refusal(character, { type: 'burn', spellLevel: 4 })).toBe(
      'spell-level-not-castable',
    )
  })

  test('is refused at sorcerer level 1, which has no sorcery points', () => {
    expect(refusal(newCharacter(1), { type: 'burn', spellLevel: 1 })).toBe(
      'no-sorcery-points-yet',
    )
  })

  test('shares the high-level cast with casting', () => {
    const burned = apply(empty, { type: 'burn', spellLevel: 6 })
    expect(refusal(burned, { type: 'cast', spellLevel: 6 })).toBe(
      'high-level-cast-used',
    )
    const cast = apply(empty, { type: 'cast', spellLevel: 6 })
    expect(refusal(cast, { type: 'burn', spellLevel: 6 })).toBe(
      'high-level-cast-used',
    )
  })
})

describe('adjust', () => {
  const spent: StandardCharacter = {
    ...newCharacter(5),
    spellPoints: 10,
    sorceryPoints: 3,
  }

  test('changes only the chosen pool', () => {
    expect(
      apply(spent, { type: 'adjust', pool: 'spellPoints', by: 1 }),
    ).toEqual({ ...spent, spellPoints: 11 })
    expect(
      apply(spent, { type: 'adjust', pool: 'sorceryPoints', by: -1 }),
    ).toEqual({ ...spent, sorceryPoints: 2 })
  })

  test('may take spell points over-maximum', () => {
    expect(
      apply(newCharacter(5), { type: 'adjust', pool: 'spellPoints', by: 1 })
        .spellPoints,
    ).toBe(28)
  })

  test('never takes sorcery points above their maximum', () => {
    expect(
      refusal(newCharacter(5), {
        type: 'adjust',
        pool: 'sorceryPoints',
        by: 1,
      }),
    ).toBe('above-maximum')
  })

  test.each(['spellPoints', 'sorceryPoints'] as const)(
    'never takes %s below zero',
    (pool) => {
      expect(
        refusal({ ...spent, [pool]: 0 }, { type: 'adjust', pool, by: -1 }),
      ).toBe('below-zero')
    },
  )
})

describe('short rest', () => {
  test.each([1, 2, 3, 4])('is refused at sorcerer level %i', (level) => {
    const spent = { ...newCharacter(level), sorceryPoints: 0 }
    expect(refusal(spent, { type: 'short-rest' })).toBe('no-short-rest-yet')
    expect(shortRestRecovery(level)).toBe(0)
  })

  test.each([
    [5, 2],
    [6, 3],
    [7, 3],
    [8, 4],
    [9, 4],
    [10, 5],
    [11, 5],
    [12, 6],
    [13, 6],
    [14, 7],
    [15, 7],
    [16, 8],
    [17, 8],
    [18, 9],
    [19, 9],
    [20, 10],
  ])(
    'at sorcerer level %i restores %i sorcery points and nothing else',
    (level, recovered) => {
      const spent: StandardCharacter = {
        ...newCharacter(level),
        spellPoints: 0,
        sorceryPoints: 0,
        innateSorceryUses: 0,
      }
      expect(shortRestRecovery(level)).toBe(recovered)
      expect(apply(spent, { type: 'short-rest' })).toEqual({
        ...spent,
        sorceryPoints: recovered,
        shortRestUsed: true,
      })
    },
  )

  test('never takes sorcery points above their maximum', () => {
    const nearlyFull = { ...newCharacter(10), sorceryPoints: 8 }
    expect(apply(nearlyFull, { type: 'short-rest' }).sorceryPoints).toBe(10)
  })

  test('leaves over-maximum spell points and used high-level casts alone', () => {
    const character: StandardCharacter = {
      ...newCharacter(11),
      spellPoints: 80,
      usedHighLevelCasts: [6],
    }
    expect(apply(character, { type: 'short-rest' })).toMatchObject({
      spellPoints: 80,
      usedHighLevelCasts: [6],
    })
  })

  test('works once, until a long rest', () => {
    const spent = { ...newCharacter(5), sorceryPoints: 0 }
    const rested = apply(spent, { type: 'short-rest' })
    expect(refusal(rested, { type: 'short-rest' })).toBe('short-rest-used')
    expect(apply(rested, { type: 'long-rest' })).toEqual(newCharacter(5))
  })

  test('a level up does not bring it back', () => {
    const rested = apply(newCharacter(5), { type: 'short-rest' })
    const levelled = apply(rested, { type: 'set-level', sorcererLevel: 6 })
    expect(refusal(levelled, { type: 'short-rest' })).toBe('short-rest-used')
  })
})

describe('Innate Sorcery uses', () => {
  test('two can be used, then none until a long rest', () => {
    const once = apply(newCharacter(1), { type: 'use-innate-sorcery' })
    expect(once).toEqual({ ...newCharacter(1), innateSorceryUses: 1 })
    const twice = apply(once, { type: 'use-innate-sorcery' })
    expect(refusal(twice, { type: 'use-innate-sorcery' })).toBe(
      'no-innate-sorcery-uses',
    )
    expect(apply(twice, { type: 'long-rest' })).toEqual(newCharacter(1))
  })

  test('can be restored by hand, up to two', () => {
    const once = apply(newCharacter(1), { type: 'use-innate-sorcery' })
    expect(apply(once, { type: 'restore-innate-sorcery' })).toEqual(
      newCharacter(1),
    )
    expect(refusal(newCharacter(1), { type: 'restore-innate-sorcery' })).toBe(
      'all-innate-sorcery-uses-left',
    )
  })

  describe('once both are gone', () => {
    const noneLeft = (level: number) => ({
      ...newCharacter(level),
      innateSorceryUses: 0,
    })

    test('costs 2 sorcery points from sorcerer level 7', () => {
      expect(innateSorceryCost(noneLeft(7))).toBe(2)
      expect(apply(noneLeft(7), { type: 'use-innate-sorcery' })).toEqual({
        ...noneLeft(7),
        sorceryPoints: 5,
      })
    })

    test('is refused below sorcerer level 7', () => {
      expect(innateSorceryCost(noneLeft(6))).toBeNull()
      expect(refusal(noneLeft(6), { type: 'use-innate-sorcery' })).toBe(
        'no-innate-sorcery-uses',
      )
    })

    test('is refused without the sorcery points, whatever the spell points', () => {
      const poor = { ...noneLeft(7), sorceryPoints: 1 }
      expect(refusal(poor, { type: 'use-innate-sorcery' })).toBe(
        'not-enough-sorcery-points',
      )
    })
  })

  test('costs nothing while a use is left', () => {
    expect(innateSorceryCost(newCharacter(20))).toBe(0)
    expect(
      apply(newCharacter(20), { type: 'use-innate-sorcery' }).sorceryPoints,
    ).toBe(20)
  })

  test('a level up leaves them as they are', () => {
    const once = apply(newCharacter(4), { type: 'use-innate-sorcery' })
    expect(
      apply(once, { type: 'set-level', sorcererLevel: 5 }).innateSorceryUses,
    ).toBe(1)
  })
})

describe('long rest', () => {
  test('returns both pools to their maximum', () => {
    const spent = { ...newCharacter(9), spellPoints: 0, sorceryPoints: 1 }
    expect(apply(spent, { type: 'long-rest' })).toEqual(newCharacter(9))
  })

  test('loses over-maximum spell points', () => {
    const over = { ...newCharacter(5), spellPoints: 32 }
    expect(apply(over, { type: 'long-rest' })).toEqual(newCharacter(5))
  })
})

describe('changing sorcerer level', () => {
  test('raising it adds the growth in each maximum to the current value', () => {
    const spent = { ...newCharacter(4), spellPoints: 5, sorceryPoints: 1 }
    expect(apply(spent, { type: 'set-level', sorcererLevel: 5 })).toMatchObject(
      {
        sorcererLevel: 5,
        spellPoints: 15,
        sorceryPoints: 2,
      },
    )
  })

  test('raising it from level 1 to 2 gains the first two sorcery points', () => {
    expect(
      apply(newCharacter(1), { type: 'set-level', sorcererLevel: 2 }),
    ).toEqual(newCharacter(2))
  })

  test('keeps over-maximum spell points', () => {
    const over = { ...newCharacter(4), spellPoints: 20 }
    expect(
      apply(over, { type: 'set-level', sorcererLevel: 5 }).spellPoints,
    ).toBe(30)
  })

  test('lowering it subtracts the difference', () => {
    const spent = { ...newCharacter(5), spellPoints: 20, sorceryPoints: 3 }
    expect(apply(spent, { type: 'set-level', sorcererLevel: 4 })).toMatchObject(
      {
        sorcererLevel: 4,
        spellPoints: 10,
        sorceryPoints: 2,
      },
    )
  })

  test('lowering it never takes a pool below zero', () => {
    const spent = { ...newCharacter(5), spellPoints: 3, sorceryPoints: 0 }
    expect(apply(spent, { type: 'set-level', sorcererLevel: 4 })).toMatchObject(
      {
        sorcererLevel: 4,
        spellPoints: 0,
        sorceryPoints: 0,
      },
    )
  })

  test.each([0, 21, -1, 4.5, NaN])('refuses level %d', (sorcererLevel) => {
    expect(refusal(newCharacter(5), { type: 'set-level', sorcererLevel })).toBe(
      'invalid-sorcerer-level',
    )
  })
})

test('a transition leaves the character it was given unchanged', () => {
  const character = Object.freeze(newCharacter(5))
  apply(character, { type: 'cast', spellLevel: 1 })
  expect(character).toEqual(newCharacter(5))
})
