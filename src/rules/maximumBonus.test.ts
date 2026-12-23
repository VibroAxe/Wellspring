import { describe, expect, test } from 'vitest'
import {
  type Action,
  type Character,
  newCharacter,
  sorceryPointMaximum,
  spellPointMaximum,
  transition,
  wellspringMaximum,
} from './rules'

function apply(character: Character, ...actions: Action[]): Character {
  return actions.reduce((current, action) => {
    const result = transition(current, action)
    if (!result.ok) throw new Error(`refused: ${result.refusal}`)
    return result.character
  }, character)
}

const spellBonus = (bonus: number): Action => ({
  type: 'set-maximum-bonus',
  pool: 'spellPoints',
  bonus,
})
const sorceryBonus = (bonus: number): Action => ({
  type: 'set-maximum-bonus',
  pool: 'sorceryPoints',
  bonus,
})
const setLevel = (sorcererLevel: number): Action => ({
  type: 'set-level',
  sorcererLevel,
})

describe('maximum bonus', () => {
  test('is added to each table value in Standard mode', () => {
    const character = apply(newCharacter(5), spellBonus(10), sorceryBonus(2))
    expect(spellPointMaximum(character)).toBe(37)
    expect(sorceryPointMaximum(character)).toBe(7)
  })

  test('both are added to the Wellspring maximum', () => {
    const character = apply(
      newCharacter(5, 'wellspring'),
      spellBonus(10),
      sorceryBonus(2),
    )
    expect(wellspringMaximum(character)).toBe(44)
    expect(character).toMatchObject({ wellspring: 44 })
  })

  test('changing it adds the change to the current value', () => {
    const spent = { ...newCharacter(5), spellPoints: 4, sorceryPoints: 1 }
    const raised = apply(spent, spellBonus(10), sorceryBonus(3))
    expect(raised).toMatchObject({ spellPoints: 14, sorceryPoints: 4 })
    expect(apply(raised, spellBonus(6))).toMatchObject({ spellPoints: 10 })
  })

  test('clearing it returns the maximum to the table value', () => {
    const cleared = apply(newCharacter(5), spellBonus(10), spellBonus(0))
    expect(cleared).toEqual(newCharacter(5))
  })

  test('never takes the current value below zero', () => {
    const spent = { ...newCharacter(5), spellPoints: 4 }
    expect(apply(spent, spellBonus(-10))).toMatchObject({ spellPoints: 0 })
    const wellspring = { ...newCharacter(5, 'wellspring'), wellspring: 4 }
    expect(apply(wellspring, spellBonus(-10))).toMatchObject({ wellspring: 0 })
  })

  test('may be negative, but a maximum never goes below zero', () => {
    const character = apply(newCharacter(5), spellBonus(-7), sorceryBonus(-9))
    expect(spellPointMaximum(character)).toBe(20)
    expect(sorceryPointMaximum(character)).toBe(0)
  })

  test.each([1.5, NaN, Infinity])('refuses %d', (bonus) => {
    expect(transition(newCharacter(5), spellBonus(bonus))).toEqual({
      ok: false,
      refusal: 'invalid-maximum-bonus',
    })
  })

  test.each(['standard', 'wellspring'] as const)(
    'survives a long rest in %s mode',
    (mode) => {
      const character = apply(newCharacter(5, mode), spellBonus(3))
      expect(apply(character, { type: 'long-rest' })).toEqual(character)
    },
  )

  test('survives a change of mode in either direction', () => {
    const character = apply(newCharacter(5), spellBonus(10), sorceryBonus(2))
    const merged = apply(character, { type: 'set-mode', mode: 'wellspring' })
    expect(merged).toMatchObject({ wellspring: 44 })
    expect(apply(merged, { type: 'set-mode', mode: 'standard' })).toEqual(
      character,
    )
  })

  test('does not let a level 1 sorcerer burn', () => {
    const character = apply(newCharacter(1), sorceryBonus(2))
    expect(transition(character, { type: 'burn', spellLevel: 1 })).toEqual({
      ok: false,
      refusal: 'no-sorcery-points-yet',
    })
  })
})

describe('level up mid-session', () => {
  const inUse = {
    usedHighLevelCasts: [6],
    shortRestUsed: true,
    innateSorceryUses: 1,
  } as const

  test.each([0, 10, -5])(
    'in Standard mode grows by the same amount with a bonus of %i',
    (bonus) => {
      const spent = {
        ...apply(newCharacter(12), spellBonus(bonus)),
        ...inUse,
        spellPoints: 8,
        sorceryPoints: 3,
      }
      expect(apply(spent as Character, setLevel(13))).toEqual({
        ...spent,
        sorcererLevel: 13,
        spellPoints: 18,
        sorceryPoints: 4,
      })
    },
  )

  test.each([0, 10, -5])(
    'in Wellspring mode grows by the same amount with a bonus of %i',
    (bonus) => {
      const spent = {
        ...apply(newCharacter(12, 'wellspring'), spellBonus(bonus)),
        ...inUse,
        wellspring: 8,
      }
      expect(apply(spent as Character, setLevel(13))).toEqual({
        ...spent,
        sorcererLevel: 13,
        wellspring: 19,
      })
    },
  )
})
