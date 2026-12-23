import { expect, test } from 'vitest'
import { newCharacter } from '../rules/rules'
import {
  activeCharacter,
  addCharacter,
  EMPTY_ROSTER,
  makeActive,
  removeCharacter,
  updateCharacter,
} from './roster'

const details = (name: string) => ({
  name,
  sheetLink: '',
  embedSheet: false,
  state: newCharacter(1),
})
const three = ['Ash', 'Bryn', 'Cade'].reduce(
  (roster, name) => addCharacter(roster, details(name)),
  EMPTY_ROSTER,
)
const idOf = (name: string) =>
  three.characters.find((character) => character.name === name)!.id

test('a new character becomes active', () => {
  expect(activeCharacter(EMPTY_ROSTER)).toBeUndefined()
  expect(activeCharacter(three)?.name).toBe('Cade')
  expect(new Set(three.characters.map(({ id }) => id)).size).toBe(3)
})

test('switching changes only which character is active', () => {
  const switched = makeActive(three, idOf('Ash'))
  expect(activeCharacter(switched)?.name).toBe('Ash')
  expect(switched.characters).toEqual(three.characters)
})

test('updating changes only that character', () => {
  const updated = updateCharacter(three, idOf('Bryn'), { name: 'Brynn' })
  expect(updated.characters.map(({ name }) => name)).toEqual([
    'Ash',
    'Brynn',
    'Cade',
  ])
})

test('deleting the active character makes the next in the list active', () => {
  const roster = removeCharacter(makeActive(three, idOf('Ash')), idOf('Ash'))
  expect(activeCharacter(roster)?.name).toBe('Bryn')
})

test('deleting the active character at the end falls back to the one before', () => {
  expect(activeCharacter(removeCharacter(three, idOf('Cade')))?.name).toBe(
    'Bryn',
  )
})

test('deleting another character leaves the active one active', () => {
  expect(activeCharacter(removeCharacter(three, idOf('Ash')))?.name).toBe(
    'Cade',
  )
})

test('deleting the last character leaves an empty roster', () => {
  const one = addCharacter(EMPTY_ROSTER, details('Ash'))
  expect(removeCharacter(one, one.characters[0]!.id)).toEqual(EMPTY_ROSTER)
})
