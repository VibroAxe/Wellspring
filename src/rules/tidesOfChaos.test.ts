import { describe, expect, test } from 'vitest'
import { type Action, type Character, newCharacter, transition } from './rules'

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

const use: Action = { type: 'use-tides-of-chaos' }
const track: Action = { type: 'set-tides-of-chaos', tracked: true }

describe.each(['standard', 'wellspring'] as const)('in %s mode', (mode) => {
  const without = newCharacter(5, mode)
  const ready = apply(without, track)
  const used = apply(ready, use)

  test('it is there only once the player asks for it', () => {
    expect(without.tidesOfChaos).toBeNull()
    expect(refusal(without, use)).toBe('no-tides-of-chaos')
    expect(ready).toEqual({ ...without, tidesOfChaos: 'ready' })
    expect(apply(used, { type: 'set-tides-of-chaos', tracked: false })).toEqual(
      without,
    )
  })

  test('it costs nothing, and cannot be used again', () => {
    expect(used).toEqual({ ...ready, tidesOfChaos: 'used' })
    expect(refusal(used, use)).toBe('tides-of-chaos-used')
  })

  test('casting a spell of any level brings it back', () => {
    for (const spellLevel of [1, 3] as const) {
      const cast = apply(used, { type: 'cast', spellLevel })
      expect(cast.tidesOfChaos).toBe('ready')
    }
    const high = apply(newCharacter(11, mode), track, use, {
      type: 'cast',
      spellLevel: 6,
    })
    expect(high).toMatchObject({
      tidesOfChaos: 'ready',
      usedHighLevelCasts: [6],
    })
  })

  test('a spell that cannot be cast does not', () => {
    expect(refusal(used, { type: 'cast', spellLevel: 9 })).toBeDefined()
  })

  test('a long rest brings it back, and nothing else does', () => {
    expect(apply(used, { type: 'long-rest' })).toEqual(ready)
    for (const action of [
      { type: 'short-rest' },
      { type: 'spend', points: 2 },
      { type: 'use-innate-sorcery' },
      { type: 'set-level', sorcererLevel: 6 },
    ] as const) {
      expect(apply(used, action).tidesOfChaos).toBe('used')
    }
  })

  test('a character without it does not gain it', () => {
    expect(
      apply(without, { type: 'cast', spellLevel: 1 }).tidesOfChaos,
    ).toBeNull()
    expect(apply(without, { type: 'long-rest' }).tidesOfChaos).toBeNull()
  })
})

test('funding and burning are not casts', () => {
  const used = apply(newCharacter(5), track, use)
  for (const type of ['fund', 'burn'] as const) {
    expect(apply(used, { type, spellLevel: 1 }).tidesOfChaos).toBe('used')
  }
})

test('a change of mode keeps it, ready as after a long rest', () => {
  const used = apply(newCharacter(5), track, use)
  expect(
    apply(used, { type: 'set-mode', mode: 'wellspring' }).tidesOfChaos,
  ).toBe('ready')
})
