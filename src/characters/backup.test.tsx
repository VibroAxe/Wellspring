import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App'
import { button, createCharacter, pool, startAtLevel, tap } from '../testApp'
import { type Roster } from './roster'
import { load, RECORD_KEY, writeRecord } from './storage'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const stored = () => localStorage.getItem(RECORD_KEY)!
const names = () => {
  const loaded = load()
  return loaded.ok && loaded.roster.characters.map(({ name }) => name)
}

async function loadFile(text: string, message: string) {
  const file = new File([text], 'backup.json')
  fireEvent.change(screen.getByLabelText('Backup file'), {
    target: { files: [file] },
  })
  await screen.findByText(message)
}

/** Leaves the app open with nothing in it, as on a new device. */
function newDevice() {
  cleanup()
  localStorage.clear()
  render(<App />)
}

test('characters saved to a file load on a new device, just as they were', async () => {
  let blob: Blob | undefined
  let name = ''
  URL.createObjectURL = vi.fn((object: Blob) => {
    blob = object
    return 'blob:backup'
  })
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    name = this.download
  })
  startAtLevel(5, 'wellspring')
  tap('Cast 3rd (5)')
  tap('New character')
  createCharacter('Ash', 3)
  tap('Play Vex')
  tap('Save to a file')
  expect(name).toMatch(/^wellspring-characters-\d{4}-\d\d-\d\d\.json$/)
  const before = JSON.parse(stored()) as Roster

  newDevice()
  expect(screen.queryByRole('button', { name: 'Save to a file' })).toBeNull()
  await loadFile(await blob!.text(), 'Added Vex and Ash.')
  expect(JSON.parse(stored())).toEqual(before)
  expect(pool('Wellspring')).toBe('27 / 32')
  tap('Undo')
  expect(pool('Wellspring')).toBe('32 / 32')
})

test('loading adds to the characters here, and never changes them', async () => {
  startAtLevel(5)
  const backup = stored()
  await loadFile(backup, 'Vex was already here.')
  expect(stored()).toBe(backup)

  tap('Cast 3rd (5)')
  expect(screen.queryByText('Vex was already here.')).toBeNull()
  await loadFile(backup, 'Added Vex (2).')
  expect(names()).toEqual(['Vex', 'Vex (2)'])
  expect(pool('Spell points')).toBe('22 / 27')
  await loadFile(backup, 'Vex was already here.')
  expect(names()).toEqual(['Vex', 'Vex (2)'])
  tap('Play Vex (2)')
  expect(pool('Spell points')).toBe('27 / 27')
})

test('a new device gets every character in a file, even two that are alike', async () => {
  startAtLevel(5)
  tap('New character')
  createCharacter('Vex', 5)
  const backup = stored()
  newDevice()
  await loadFile(backup, 'Added Vex and Vex (2).')
  await loadFile(backup, 'Vex and Vex were already here.')
  expect(names()).toEqual(['Vex', 'Vex (2)'])
})

test('a file that cannot be used is refused and nothing changes', async () => {
  startAtLevel(5)
  const before = stored()
  const damaged =
    'This file is damaged, or is not a Wellspring backup. Nothing has changed here.'
  await loadFile('holiday photo', damaged)
  await loadFile('{"some":"other file"}', damaged)
  await loadFile(
    before.replace('"sorcererLevel":5', '"sorcererLevel":99'),
    damaged,
  )
  await loadFile(
    before.replace(/"version":\d+/, '"version":999'),
    'This file was saved by a newer version of Wellspring. Reload this page to update it, then try again. Nothing has changed here.',
  )
  await loadFile(
    writeRecord({ characters: [], activeId: null }),
    'There are no characters in this file.',
  )
  expect(stored()).toBe(before)
  button('Save to a file')
})
