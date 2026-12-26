import { describe, expect, test } from 'vitest'
import {
  concentrationDifficulty,
  type Action,
  type Character,
  newCharacter,
  transition,
} from './rules'

function apply(character: Character, action: Action): Character {
  const result = transition(character, action)
  if (!result.ok) throw new Error(`refused: ${result.refusal}`)
  return result.character
}

function refusal(character: Character, action: Action) {
  const result = transition(character, action)
  return result.ok ? undefined : result.refusal
}

describe.each(['standard', 'wellspring'] as const)('in %s mode', (mode) => {
  const none = newCharacter(5, mode)
  const having = (
    current: number,
    temporary = 0,
    temporaryMaximum = temporary,
  ): Character => ({
    ...none,
    hitPoints: { maximum: 30, current, temporary, temporaryMaximum },
  })

  test('a new character has none until a maximum is set', () => {
    expect(none.hitPoints).toBeNull()
    for (const type of ['damage', 'heal', 'set-temporary-hit-points'] as const)
      expect(refusal(none, { type, points: 1 })).toBe('no-hit-points')
    expect(apply(none, { type: 'set-hit-point-maximum', maximum: 30 })).toEqual(
      having(30),
    )
  })

  test('damage comes off, and stops at zero', () => {
    expect(apply(having(30), { type: 'damage', points: 12 })).toEqual(
      having(18),
    )
    expect(apply(having(5), { type: 'damage', points: 12 })).toEqual(having(0))
    expect(refusal(having(0), { type: 'damage', points: 1 })).toBe('below-zero')
  })

  test.each([
    [1, 10],
    [21, 10],
    [22, 11],
    [23, 11],
    [60, 30],
    [200, 30],
  ])('%i damage has concentration DC %i', (damage, difficulty) => {
    expect(concentrationDifficulty(damage)).toBe(difficulty)
  })

  test('damage comes off temporary hit points first', () => {
    expect(apply(having(20, 5), { type: 'damage', points: 3 })).toEqual(
      having(20, 2, 5),
    )
    expect(apply(having(20, 5), { type: 'damage', points: 12 })).toEqual(
      having(13),
    )
  })

  test('healing stops at the maximum and leaves temporary ones alone', () => {
    expect(apply(having(10, 4), { type: 'heal', points: 8 })).toEqual(
      having(18, 4),
    )
    expect(apply(having(28), { type: 'heal', points: 8 })).toEqual(having(30))
    expect(refusal(having(30), { type: 'heal', points: 8 })).toBe(
      'above-maximum',
    )
  })

  test('new temporary hit points replace the old, and never add to them', () => {
    expect(
      apply(having(20, 5), { type: 'set-temporary-hit-points', points: 8 }),
    ).toEqual(having(20, 8))
  })

  test.each([0, -1, 1.5, NaN])('an amount of %d is refused', (points) => {
    for (const type of ['damage', 'heal', 'set-temporary-hit-points'] as const)
      expect(refusal(having(10), { type, points })).toBe('invalid-amount')
  })

  test('a long rest restores them and ends temporary ones', () => {
    expect(apply(having(3, 5), { type: 'long-rest' })).toEqual(having(30))
  })

  test('a short rest and a level up leave them alone', () => {
    const hurt = having(3, 5)
    expect(apply(hurt, { type: 'short-rest' }).hitPoints).toEqual(
      hurt.hitPoints,
    )
    expect(
      apply(hurt, { type: 'set-level', sorcererLevel: 6 }).hitPoints,
    ).toEqual(hurt.hitPoints)
  })

  test('a higher maximum adds its growth, and a lower one only caps', () => {
    const set = (character: Character, maximum: number | null) =>
      apply(character, { type: 'set-hit-point-maximum', maximum }).hitPoints
    expect(set(having(12, 2), 36)).toEqual({
      maximum: 36,
      current: 18,
      temporary: 2,
      temporaryMaximum: 2,
    })
    expect(set(having(12), 25)?.current).toBe(12)
    expect(set(having(30), 25)?.current).toBe(25)
    expect(set(having(12), null)).toBeNull()
    for (const maximum of [0, -5, 2.5])
      expect(refusal(none, { type: 'set-hit-point-maximum', maximum })).toBe(
        'invalid-hit-point-maximum',
      )
  })
})
