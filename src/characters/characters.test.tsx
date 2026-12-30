import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { App } from '../App'
import {
  button,
  createCharacter,
  field,
  fill,
  pool,
  startAtLevel,
  tap,
} from '../testApp'
import { reloadPage } from '../newVersion'
import { RECORD_KEY } from './storage'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const playing = () => screen.getByRole('heading', { level: 2, name: /level/ })
const listed = () =>
  within(screen.getByRole('list', { name: 'Characters' }))
    .getAllByRole('listitem')
    .map((item) => item.querySelector('strong')?.textContent)

function reopen() {
  cleanup()
  render(<App />)
}

test('the first visit leads straight to creating a character', () => {
  render(<App />)
  screen.getByRole('heading', { name: 'New character' })
  expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull()
  const mode = screen.getByLabelText<HTMLSelectElement>('Mode')
  expect(mode.value).toBe('wellspring')
  expect([...mode.options].map((option) => option.text)).toEqual([
    'Wellspring mode',
    'Standard mode',
  ])
  expect(
    screen.getByRole('link', { name: /What is the difference/ }),
  ).toHaveProperty('hash', '#/explainer')
  createCharacter('Vex', 5, 'wellspring')
  expect(playing().textContent).toBe('Vex, level 5, Wellspring mode')
  expect(pool('Wellspring')).toBe('32 / 32')
})

test('a character needs a name and a web address for its sheet link', () => {
  render(<App />)
  createCharacter('  ')
  screen.getByText('Give your character a name.')
  fill('Sheet link', 'javascript:alert(1)')
  createCharacter('Vex')
  screen.getByText('The sheet link must start with https:// or http://.')
  fill('Sheet link', 'https://example.com/vex')
  createCharacter('Vex')
  expect(playing().textContent).toContain('Vex')
})

test('switching changes what the tracker shows', () => {
  startAtLevel(5)
  tap('Cast 1st (2)')
  tap('New character')
  createCharacter('Ash', 3)
  expect(listed()).toEqual(['Vex', 'Ash'])
  expect(pool('Spell points')).toBe('14 / 14')
  tap('Play Vex')
  expect(playing().textContent).toContain('Vex')
  expect(pool('Spell points')).toBe('25 / 27')
})

test('characters and their points are still there after reopening', () => {
  startAtLevel(5)
  tap('Cast 3rd (5)')
  tap('New character')
  createCharacter('Ash', 3)
  tap('Play Vex')
  reopen()
  expect(listed()).toEqual(['Vex', 'Ash'])
  expect(playing().textContent).toContain('Vex')
  expect(pool('Spell points')).toBe('22 / 27')
})

test('editing levels up without a rest and sets a maximum bonus', () => {
  startAtLevel(4)
  tap('Cast 2nd (3)')
  tap('Edit Vex')
  fill('Name', 'Vexa')
  fill('Sorcerer level', '5')
  fill('Spell point maximum bonus', '10')
  tap('Save')
  expect(playing().textContent).toContain('Vexa, level 5')
  expect(pool('Spell points')).toBe('34 / 37')

  tap('Edit Vexa')
  expect(field('Spell point maximum bonus').value).toBe('10')
  fill('Spell point maximum bonus', '')
  tap('Save')
  expect(pool('Spell points')).toBe('24 / 27')
})

const bonusFields = () =>
  screen.getAllByLabelText(/maximum bonus/).map((input) => {
    const label = input.closest('label')?.textContent?.trim()
    return [label, (input as HTMLInputElement).value]
  })

test('Tides of Chaos is for the characters that have it', () => {
  startAtLevel(5)
  const tides = () => screen.queryByRole('button', { name: /Tides of Chaos/ })
  expect(tides()).toBeNull()
  tap('Edit Vex')
  fireEvent.click(screen.getByLabelText('Track Tides of Chaos'))
  tap('Save')
  expect(log()[0]).toBe('Track Tides of Chaos')
  tap('Use Tides of Chaos (ready)')
  expect(log()[0]).toBe('Use Tides of Chaos')
  expect(button('Use Tides of Chaos (used)').disabled).toBe(true)
  tap('Cast 1st (2)')
  expect(log()[0]).toBe('Cast 1st: −2 (roll for a surge)')
  expect(screen.getByRole('dialog').textContent).toContain('Wild Magic Surge!')
  tap('Got it')
  expect(screen.queryByRole('dialog')).toBeNull()
  tap('Cast 1st (2)')
  expect(log()[0]).toBe('Cast 1st: −2')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(button('Use Tides of Chaos (ready)').disabled).toBe(false)
  tap('Undo')
  tap('Undo')
  button('Use Tides of Chaos (used)')
  reopen()
  button('Use Tides of Chaos (used)')
  tap('Edit Vex')
  fireEvent.click(screen.getByLabelText('Track Tides of Chaos'))
  tap('Save')
  expect(tides()).toBeNull()
  tap('New character')
  createCharacter('Ash')
  expect(tides()).toBeNull()
})

test('luck points are for the characters that have them', () => {
  startAtLevel(5)
  const luck = () => screen.queryByRole('button', { name: /luck point/ })
  expect(luck()).toBeNull()
  tap('Edit Vex')
  const number = 'Number of luck points'
  const track = () =>
    fireEvent.click(screen.getByLabelText('Track luck points'))
  expect(screen.queryByLabelText(number)).toBeNull()
  track()
  const field = () => screen.getByLabelText<HTMLInputElement>(number)
  expect(field().value).toBe('')
  expect(field().placeholder).toBe('3')
  fill('Sorcerer level', '9')
  expect(field().placeholder).toBe('4')
  fill('Sorcerer level', '5')
  tap('Save')
  expect(log()[0]).toBe('Luck points: 3')
  button('Use a luck point (3 of 3 left)')
  tap('Edit Vex')
  fill(number, '0')
  tap('Save')
  expect(screen.getByRole('alert').textContent).toBe(
    'The number of luck points must be a whole number, 1 or more.',
  )
  fill(number, '2')
  tap('Save')
  expect(log()[0]).toBe('Luck points: 2')
  tap('Use a luck point (2 of 2 left)')
  expect(log()[0]).toBe('Luck: 1 left')
  const dots = () => [
    luck()!.querySelectorAll('i').length,
    luck()!.querySelectorAll('i.left').length,
  ]
  expect(dots()).toEqual([2, 1])
  tap('Use a luck point (1 of 2 left)')
  reopen()
  expect(button('Use a luck point (0 of 2 left)').disabled).toBe(true)
  tap('Undo')
  button('Use a luck point (1 of 2 left)')
  tap('Long rest')
  button('Use a luck point (2 of 2 left)')
  tap('Edit Vex')
  fill(number, '7')
  tap('Save')
  expect(luck()!.textContent).toBe('Luck7/7')
  tap('Edit Vex')
  track()
  expect(screen.queryByLabelText(number)).toBeNull()
  tap('Save')
  expect(luck()).toBeNull()
})

describe('a change of level asks about what the app cannot work out', () => {
  const inDialog = (label: string) =>
    within(screen.getByRole('dialog')).queryByLabelText<HTMLInputElement>(label)
  const enter = (label: string, value: string) =>
    fireEvent.change(inDialog(label)!, { target: { value } })
  const change = (level: number) => {
    tap('Edit Vex')
    fill('Sorcerer level', String(level))
    tap('Save')
  }
  const start = (hitPoints: string, luck: string) => {
    startAtLevel(5)
    tap('Edit Vex')
    fill('Hit point maximum', hitPoints)
    if (luck) {
      fireEvent.click(screen.getByLabelText('Track luck points'))
      fill('Number of luck points', luck)
    }
    tap('Save')
    expect(screen.queryByRole('dialog')).toBeNull()
  }

  test.each([6, 4])('from 5 to %i', (level) => {
    start('30', '5')
    change(level)
    screen.getByRole('dialog', { name: `Level 5 to ${level}` })
    expect(inDialog('Hit point maximum')!.value).toBe('30')
    expect(inDialog('Number of luck points')!.value).toBe('5')
    enter('Hit point maximum', '')
    tap('Save')
    expect(screen.getByRole('alert').textContent).toBe(
      'The hit point maximum must be a whole number, 1 or more.',
    )
    enter('Hit point maximum', '36')
    enter('Number of luck points', '4')
    tap('Save')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(playing().textContent).toContain(`level ${level}`)
    button('Hit points 36 of 36')
    button('Use a luck point (4 of 4 left)')
  })

  test.each([
    ['a guess is made again', '', 9, 4],
    ['a guess is made again on the way down', '', 4, 2],
    ['an entered number is kept', '3', 9, 3],
  ])('luck points: %s', (_, entered, level, points) => {
    start('', entered || '1')
    if (!entered) {
      tap('Edit Vex')
      fill('Number of luck points', '')
      tap('Save')
      button('Use a luck point (3 of 3 left)')
    }
    change(level)
    expect(inDialog('Number of luck points')!.value).toBe(entered)
    tap('Save')
    button(`Use a luck point (${points} of ${points} left)`)
  })

  test('only for what the character tracks', () => {
    start('30', '')
    change(6)
    expect(inDialog('Number of luck points')).toBeNull()
    tap('Cancel')
    tap('Cancel')
    expect(playing().textContent).toContain('level 5')
    tap('Edit Vex')
    fill('Hit point maximum', '')
    fill('Sorcerer level', '6')
    tap('Save')
    expect(playing().textContent).toContain('level 6')
  })

  test('before asking about a change of mode', () => {
    start('30', '')
    tap('Edit Vex')
    fill('Mode', 'wellspring')
    fill('Sorcerer level', '6')
    tap('Save')
    enter('Hit point maximum', '36')
    tap('Save')
    tap('Switch mode')
    expect(playing().textContent).toBe('Vex, level 6, Wellspring mode')
    button('Hit points 36 of 36')
  })
})

test('Wellspring mode has one maximum bonus', () => {
  startAtLevel(5, 'wellspring')
  tap('Edit Vex')
  expect(bonusFields()).toEqual([['Wellspring maximum bonus', '']])
  fill('Wellspring maximum bonus', '4')
  tap('Save')
  expect(pool('Wellspring')).toBe('36 / 36')
  expect(log()[0]).toBe('Wellspring maximum bonus 0 to 4: +4')
  tap('Edit Vex')
  expect(bonusFields()).toEqual([['Wellspring maximum bonus', '4']])
})

test('a change of mode keeps the maximum bonuses, added together or apart', () => {
  startAtLevel(5)
  tap('Edit Vex')
  fill('Spell point maximum bonus', '2')
  fill('Sorcery point maximum bonus', '3')
  fill('Mode', 'wellspring')
  expect(bonusFields()).toEqual([['Wellspring maximum bonus', '5']])
  tap('Save')
  tap('Switch mode')
  expect(pool('Wellspring')).toBe('37 / 37')

  tap('Edit Vex')
  fill('Wellspring maximum bonus', '7')
  fill('Mode', 'standard')
  expect(bonusFields()).toEqual([
    ['Spell point maximum bonus', '4'],
    ['Sorcery point maximum bonus', '3'],
  ])
})

test('cancelling an edit changes nothing', () => {
  startAtLevel(4)
  tap('Edit Vex')
  fill('Sorcerer level', '5')
  tap('Cancel')
  expect(playing().textContent).toContain('level 4')
})

test('changing mode asks first, then resets the character', () => {
  startAtLevel(5)
  tap('Cast 3rd (5)')
  tap('Edit Vex')
  fill('Mode', 'wellspring')
  tap('Save')
  expect(screen.getByRole('dialog').textContent).toContain('long rest')
  tap('Cancel')
  tap('Cancel')
  expect(pool('Spell points')).toBe('22 / 27')

  tap('Edit Vex')
  fill('Mode', 'wellspring')
  tap('Save')
  tap('Switch mode')
  expect(pool('Wellspring')).toBe('32 / 32')
})

test('deleting asks first, then moves to the next character', () => {
  startAtLevel(5)
  tap('New character')
  createCharacter('Ash', 3)
  tap('Play Vex')
  tap('Delete Vex')
  tap('Cancel')
  expect(listed()).toEqual(['Vex', 'Ash'])

  tap('Delete Vex')
  tap('Delete')
  expect(listed()).toEqual(['Ash'])
  expect(playing().textContent).toContain('Ash')

  tap('Delete Ash')
  tap('Delete')
  screen.getByRole('heading', { name: 'New character' })
})

/** Opens the app as the page does, reloading once if it asks to. */
function openUnreadable(record: string) {
  const reload = vi.spyOn(reloadPage, 'now').mockReturnValue()
  localStorage.setItem(RECORD_KEY, record)
  render(<App />)
  screen.getByText(/Checking for a new version/)
  expect(reload).toHaveBeenCalledTimes(1)
  reopen()
  expect(reload).toHaveBeenCalledTimes(1)
  return reload
}

test('characters from a newer version are never offered for wiping', () => {
  const reload = openUnreadable('{"version":99}')
  screen.getByRole('heading', { name: 'Wellspring needs to update' })
  expect(screen.queryByRole('button', { name: /start fresh/ })).toBeNull()
  tap('Check again')
  expect(reload).toHaveBeenCalledTimes(2)
  expect(localStorage.getItem(RECORD_KEY)).toBe('{"version":99}')
})

test('a later failure checks for a new version again', () => {
  openUnreadable('broken')
  tap('Yes, start fresh')
  cleanup()
  vi.restoreAllMocks()
  openUnreadable('broken again')
})

test('unreadable characters are only wiped after a yes', () => {
  openUnreadable('broken')
  screen.getByRole('heading', { name: 'Your characters could not be read' })
  tap('No, leave them')
  screen.getByText(/Nothing has been changed/)
  expect(localStorage.getItem(RECORD_KEY)).toBe('broken')
  expect(localStorage.length).toBe(1)

  tap('Try again')
  tap('Yes, start fresh')
  screen.getByRole('heading', { name: 'New character' })
  expect(localStorage.getItem(RECORD_KEY)).toBeNull()
  expect(Object.values({ ...localStorage })).toEqual(['broken'])
})

test('says so when a change cannot be saved', () => {
  startAtLevel(5)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError')
  })
  tap('Cast 1st (2)')
  expect(screen.getByRole('alert').textContent).toContain('could not be saved')
  expect(button('Cast 1st (2)').disabled).toBe(false)
})

test('follows changes made in another tab', () => {
  startAtLevel(5)
  const elsewhere = localStorage
    .getItem(RECORD_KEY)!
    .replace('"spellPoints":27', '"spellPoints":9')
  localStorage.setItem(RECORD_KEY, elsewhere)
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key: RECORD_KEY }))
  })
  expect(pool('Spell points')).toBe('9 / 27')
})

const log = () =>
  within(screen.getByRole('list', { name: 'Log' }))
    .queryAllByRole('listitem')
    .map((item) => item.textContent)

test('undo steps back through the session, and the log follows', () => {
  startAtLevel(5)
  expect(button('Undo').disabled).toBe(true)
  tap('Cast 2nd (3)')
  tap('Long rest')
  tap('Cast 1st (2)')
  expect(log()).toEqual([
    'Cast 1st: −2',
    'Long rest: +3 spell points',
    'Cast 2nd: −3',
  ])
  tap('Undo')
  tap('Undo')
  expect(pool('Spell points')).toBe('24 / 27')
  expect(log()).toEqual(['Cast 2nd: −3'])
  tap('Undo')
  expect(pool('Spell points')).toBe('27 / 27')
  expect(button('Undo').disabled).toBe(true)
})

test('undo survives reopening and is separate for each character', () => {
  startAtLevel(5)
  tap('Cast 2nd (3)')
  tap('New character')
  createCharacter('Ash', 3)
  expect(button('Undo').disabled).toBe(true)
  tap('Play Vex')
  reopen()
  tap('Undo')
  expect(pool('Spell points')).toBe('27 / 27')
})

test('a mistaken change of mode can be undone', () => {
  startAtLevel(5)
  tap('Cast 3rd (5)')
  tap('Edit Vex')
  fill('Mode', 'wellspring')
  tap('Save')
  tap('Switch mode')
  tap('Undo')
  expect(playing().textContent).toContain('Standard mode')
  expect(pool('Spell points')).toBe('22 / 27')
})

test('renaming a character is not an action', () => {
  startAtLevel(5)
  tap('Edit Vex')
  fill('Name', 'Vexa')
  tap('Save')
  expect(log()).toEqual([])
})

test('the sheet link opens in a new window', () => {
  startAtLevel(5)
  expect(screen.queryByRole('link', { name: 'Open sheet' })).toBeNull()
  tap('Edit Vex')
  fill('Sheet link', 'https://example.com/vex')
  tap('Save')
  const link = screen.getByRole<HTMLAnchorElement>('link', {
    name: 'Open sheet',
  })
  expect(link.href).toBe('https://example.com/vex')
  expect(link.target).toBe('_blank')
  expect(document.querySelector('iframe')).toBeNull()
})

test('the sheet can be embedded, with nothing else below the strip', () => {
  startAtLevel(5)
  tap('Edit Vex')
  fill('Sheet link', 'https://example.com/vex')
  fireEvent.click(screen.getByLabelText('Show the sheet below the strip'))
  tap('Save')
  tap('Menu')
  expect(screen.getByTitle<HTMLIFrameElement>('Character sheet').src).toBe(
    'https://example.com/vex',
  )
  // The sheet gets all the room: the advice is on the form instead.
  expect(document.querySelector('.sheet')?.textContent).toBe('')
  reopen()
  expect(screen.getByTitle('Character sheet')).toBeTruthy()
})

test('closing the drawer keeps a half-filled form', () => {
  startAtLevel(5)
  tap('Edit Vex')
  fill('Name', 'Vexa')
  tap('Menu')
  expect(screen.queryByRole('button', { name: 'Save' })).toBeNull()
  tap('Menu')
  tap('Save')
  expect(playing().textContent).toContain('Vexa')
})
