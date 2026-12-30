import { describe, expect, test } from 'vitest'
import {
  type Action,
  type Character,
  guessLuckMaximum,
  newCharacter,
  transition,
} from './rules'

function apply(character: Character, ...actions: Action[]): Character {
  return actions.reduce((state, action) => {
    const result = transition(state, action)
    if (!result.ok) throw new Error(`refused: ${result.refusal}`)
    return result.character
  }, character)
}

function refusal(character: Character, action: Action) {
  const result = transition(character, action)
  return result.ok ? undefined : result.refusal
}

const use: Action = { type: 'use-luck' }
const set = (maximum: number | 'guess' | null): Action => ({
  type: 'set-luck',
  maximum,
})

describe.each(['standard', 'wellspring'] as const)('in %s mode', (mode) => {
  const without = newCharacter(5, mode)
  const lucky = apply(without, set(3))
  const left = (points: number, maximum = 3) => ({
    ...lucky,
    luck: { maximum, left: points },
  })

  test('there is none until the player gives a number', () => {
    expect(without.luck).toBeNull()
    expect(refusal(without, use)).toBe('no-luck')
    expect(lucky).toEqual({ ...without, luck: { maximum: 3, left: 3 } })
    expect(apply(lucky, use, set(null))).toEqual(without)
  })

  test('the number must be whole, and 1 or more', () => {
    for (const maximum of [0, -1, 1.5, NaN]) {
      expect(refusal(without, set(maximum))).toBe('invalid-luck')
    }
  })

  test('each use takes one point and nothing else, until none are left', () => {
    expect(apply(lucky, use)).toEqual(left(2))
    const none = apply(lucky, use, use, use)
    expect(none).toEqual(left(0))
    expect(refusal(none, use)).toBe('no-luck-left')
  })

  test('only a long rest brings them back', () => {
    const used = apply(lucky, use, use)
    expect(apply(used, { type: 'long-rest' })).toEqual(lucky)
    expect(apply(used, { type: 'short-rest' }).luck).toEqual(used.luck)
    expect(apply(used, { type: 'cast', spellLevel: 1 }).luck).toEqual(used.luck)
  })

  test('raising the number adds the growth; lowering it only caps', () => {
    const used = apply(lucky, use, use)
    expect(apply(used, set(4))).toEqual(left(2, 4))
    expect(apply(used, set(2))).toEqual(left(1, 2))
    expect(apply(lucky, set(2))).toEqual(left(2, 2))
  })
})

test('a change of mode keeps luck, all back as after a long rest', () => {
  const used = apply(newCharacter(5), set(3), use)
  expect(apply(used, { type: 'set-mode', mode: 'wellspring' }).luck).toEqual({
    maximum: 3,
    left: 3,
  })
})

test('a guess follows the level, and gives way to a number', () => {
  const level = (sorcererLevel: number) =>
    ({ type: 'set-level', sorcererLevel }) as const
  const guessed = apply(newCharacter(5), set('guess'))
  const luck = (...actions: Action[]) => apply(guessed, ...actions).luck
  expect(luck()).toEqual({ maximum: 'guess', left: 3 })
  expect(luck(use, level(9))).toEqual({ maximum: 'guess', left: 3 })
  expect(luck(use, level(9), { type: 'long-rest' })?.left).toBe(4)
  expect(luck(level(4))).toEqual({ maximum: 'guess', left: 2 })
  expect(luck(use, set(5))).toEqual({ maximum: 5, left: 4 })
  expect(luck(set(5), level(9))).toEqual({ maximum: 5, left: 5 })
  expect(luck(set(5), set('guess'))).toEqual({ maximum: 'guess', left: 3 })
})

test('the guess is the proficiency bonus at the sorcerer level', () => {
  const levels = Array.from({ length: 20 }, (_, index) => index + 1)
  expect(levels.map(guessLuckMaximum)).toEqual([
    2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6,
  ])
})
