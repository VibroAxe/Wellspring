import { describe, expect, test } from 'vitest'
import { type Action, type Character, newCharacter } from '../rules/rules'
import { perform, undo } from './history'
import { addCharacter, EMPTY_ROSTER, type SavedCharacter } from './roster'

const saved = (state: Character): SavedCharacter =>
  addCharacter(EMPTY_ROSTER, {
    name: 'Vex',
    sheetLink: '',
    embedSheet: false,
    state,
  }).characters[0]!

const spent: Character = {
  ...newCharacter(11),
  spellPoints: 40,
  sorceryPoints: 7,
  usedHighLevelCasts: [6],
  innateSorceryUses: 1,
}
const merged: Character = { ...newCharacter(11, 'wellspring'), wellspring: 40 }

const hurt: Character = {
  ...newCharacter(5, 'wellspring'),
  hitPoints: { maximum: 30, current: 20, temporary: 5, temporaryMaximum: 5 },
}

describe('each action can be undone, and is logged in plain words', () => {
  test.each<[string, Character, Action]>([
    ['Cast 2nd: −3', spent, { type: 'cast', spellLevel: 2 }],
    ['Cast 6th: −9', merged, { type: 'cast', spellLevel: 6 }],
    [
      'Fund 2nd: +3 spell points, −3 sorcery points',
      spent,
      { type: 'fund', spellLevel: 2 },
    ],
    [
      'Burn 1st: −2 spell points, +1 sorcery point',
      spent,
      { type: 'burn', spellLevel: 1 },
    ],
    ['Spend: −2', merged, { type: 'spend', points: 2 }],
    [
      'Adjust spell points: +1',
      spent,
      { type: 'adjust', pool: 'spellPoints', by: 1 },
    ],
    [
      'Adjust sorcery points: −1',
      spent,
      { type: 'adjust', pool: 'sorceryPoints', by: -1 },
    ],
    [
      'Adjust the Wellspring: −1',
      merged,
      { type: 'adjust', pool: 'wellspring', by: -1 },
    ],
    ['Restore 6th', spent, { type: 'restore-high-level-cast', spellLevel: 6 }],
    ['Use Innate Sorcery', spent, { type: 'use-innate-sorcery' }],
    ['Restore Innate Sorcery', spent, { type: 'restore-innate-sorcery' }],
    // Capped at the maximum, so four of the five points count.
    ['Short rest: +4 sorcery points', spent, { type: 'short-rest' }],
    ['Short rest: +5', merged, { type: 'short-rest' }],
    [
      'Long rest: +33 spell points, +4 sorcery points',
      spent,
      { type: 'long-rest' },
    ],
    ['Long rest', newCharacter(5), { type: 'long-rest' }],
    [
      'Damage: −7 hit points, −5 temporary (concentration DC 10)',
      hurt,
      { type: 'damage', points: 12 },
    ],
    ['Heal: +1 hit point', hurt, { type: 'heal', points: 1 }],
    [
      'Temporary hit points: 8',
      hurt,
      { type: 'set-temporary-hit-points', points: 8 },
    ],
    ['Long rest: +10 hit points, −5 temporary', hurt, { type: 'long-rest' }],
    [
      'Hit point maximum: 36',
      hurt,
      { type: 'set-hit-point-maximum', maximum: 36 },
    ],
    [
      'Level 11 to 13: +10 spell points, +2 sorcery points',
      spent,
      { type: 'set-level', sorcererLevel: 13 },
    ],
    [
      'Switch to Wellspring mode',
      spent,
      { type: 'set-mode', mode: 'wellspring' },
    ],
    [
      'Spell point maximum bonus 0 to 5: +5 spell points',
      spent,
      { type: 'set-maximum-bonus', pool: 'spellPoints', bonus: 5 },
    ],
    [
      'Wellspring maximum bonus 0 to −2: −2',
      merged,
      { type: 'set-maximum-bonus', pool: 'sorceryPoints', bonus: -2 },
    ],
  ])('%s', (label, state, action) => {
    const before = saved(state)
    const after = perform(before, action)
    expect(after.history.map((entry) => entry.label)).toEqual([label])
    expect(undo(after)).toEqual(before)
  })
})

test('undo goes back one step at a time, and stops at the start', () => {
  const start = saved(newCharacter(5))
  const once = perform(start, { type: 'cast', spellLevel: 1 })
  const twice = perform(once, { type: 'cast', spellLevel: 3 })
  expect(undo(twice)).toEqual(once)
  expect(undo(undo(twice))).toEqual(start)
  expect(undo(start)).toEqual(start)
})

test('a refused action changes nothing and is not logged', () => {
  const start = saved(newCharacter(1))
  expect(perform(start, { type: 'cast', spellLevel: 9 })).toBe(start)
})

test('undo keeps the name and sheet link', () => {
  const cast = perform(saved(newCharacter(5)), { type: 'cast', spellLevel: 1 })
  expect(undo({ ...cast, name: 'Vexa' }).name).toBe('Vexa')
})

test('keeps the last 50 actions', () => {
  let character = saved(newCharacter(5))
  for (let i = 0; i < 60; i++) {
    const by = i % 2 === 0 ? -1 : 1
    character = perform(character, { type: 'adjust', pool: 'spellPoints', by })
  }
  expect(character.history).toHaveLength(50)
  character = perform(character, { type: 'long-rest' })
  expect(character.history).toHaveLength(50)
  expect(character.history.at(-1)?.label).toBe('Long rest')
})
