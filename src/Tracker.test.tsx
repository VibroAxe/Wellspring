import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Tracker } from './Tracker'

afterEach(cleanup)

const pool = (name: string) =>
  screen.getByRole('group', { name }).querySelector('output')?.textContent
const button = (name: string) =>
  screen.getByRole<HTMLButtonElement>('button', { name })
const tap = (name: string) => fireEvent.click(button(name))
const castButtons = () =>
  screen.getAllByRole('button', { name: /^Cast/ }).map((b) => b.textContent)

function renderAtLevel(level: number) {
  render(<Tracker />)
  fireEvent.change(screen.getByLabelText('Sorcerer level'), {
    target: { value: String(level) },
  })
}

test('casting spends spell points and a long rest returns them', () => {
  renderAtLevel(5)
  expect(pool('Spell points')).toBe('27 / 27')
  tap('Cast 3rd (5)')
  expect(pool('Spell points')).toBe('22 / 27')
  expect(pool('Sorcery points')).toBe('5 / 5')
  tap('Long rest')
  expect(pool('Spell points')).toBe('27 / 27')
})

test('shows one cast button per castable spell level, with its cost', () => {
  renderAtLevel(5)
  expect(castButtons()).toEqual([
    'Cast 1st (2)',
    'Cast 2nd (3)',
    'Cast 3rd (5)',
  ])
})

test('shows no sorcery points at sorcerer level 1', () => {
  renderAtLevel(1)
  expect(pool('Spell points')).toBe('4 / 4')
  expect(screen.queryByRole('group', { name: 'Sorcery points' })).toBeNull()
})

test('disables a cast the character cannot afford and says why', () => {
  renderAtLevel(1)
  tap('Cast 1st (2)')
  expect(button('Cast 1st (2)').disabled).toBe(false)
  tap('Cast 1st (2)')
  expect(button('Cast 1st (2)').disabled).toBe(true)
  expect(button('Cast 1st (2)').title).toBe('Not enough spell points')
})

test('adjusts each pool within its bounds', () => {
  renderAtLevel(2)
  tap('Add 1 spell point')
  expect(pool('Spell points')).toBe('7 / 6')
  expect(button('Add 1 sorcery point').disabled).toBe(true)
  tap('Remove 1 sorcery point')
  tap('Remove 1 sorcery point')
  expect(pool('Sorcery points')).toBe('0 / 2')
  expect(button('Remove 1 sorcery point').disabled).toBe(true)
})

test('a used high-level cast looks used, not unaffordable, and can be restored', () => {
  renderAtLevel(11)
  tap('Cast 6th (9)')
  expect(button('Cast 6th (used)').disabled).toBe(true)
  expect(button('Cast 6th (used)').title).toBe('Used until a long rest')
  tap('Restore 6th')
  expect(button('Cast 6th (9)').disabled).toBe(false)
  expect(pool('Spell points')).toBe('64 / 73')
  expect(screen.queryByRole('button', { name: 'Restore 6th' })).toBeNull()
})

test('a long rest restores high-level casts', () => {
  renderAtLevel(11)
  tap('Cast 6th (9)')
  tap('Long rest')
  expect(button('Cast 6th (9)').disabled).toBe(false)
})

test('funding marks over-maximum spell points until a long rest', () => {
  renderAtLevel(5)
  tap('Fund 3rd (5)')
  expect(pool('Spell points')).toBe('32 / 27')
  expect(pool('Sorcery points')).toBe('0 / 5')
  screen.getByText('5 over-maximum, lost on a long rest')
  expect(button('Fund 1st (2)').title).toBe('Not enough sorcery points')
  expect(screen.queryByRole('button', { name: /^Fund 4th/ })).toBeNull()
  tap('Long rest')
  expect(screen.queryByText(/over-maximum/)).toBeNull()
})

test('a burn that loses nothing happens at once', () => {
  renderAtLevel(5)
  tap('Fund 3rd (5)')
  tap('Burn 3rd (5 for 3)')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(pool('Spell points')).toBe('27 / 27')
  expect(pool('Sorcery points')).toBe('3 / 5')
})

test('a burn that would lose sorcery points can be cancelled or accepted', () => {
  renderAtLevel(5)
  tap('Remove 1 sorcery point')
  tap('Burn 3rd (5 for 3)')
  expect(screen.getByRole('dialog').textContent).toContain(
    'You gain 1 sorcery point and lose 2, because your maximum is 5.',
  )
  tap('Cancel')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(pool('Spell points')).toBe('27 / 27')
  expect(pool('Sorcery points')).toBe('4 / 5')

  tap('Burn 3rd (5 for 3)')
  tap('Burn 3rd')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(pool('Spell points')).toBe('22 / 27')
  expect(pool('Sorcery points')).toBe('5 / 5')
})

test('a high-level burn warns of the rate and the lost cast', () => {
  renderAtLevel(11)
  tap('Fund 5th (7)')
  tap('Burn 6th (9 for 6)')
  const warning = screen.getByRole('dialog').textContent
  expect(warning).toContain(
    '9 spell points for 6 sorcery points is a poor rate',
  )
  expect(warning).toContain('uses your 6th-level cast until a long rest')
  tap('Burn 6th')
  expect(button('Cast 6th (used)').disabled).toBe(true)
  expect(button('Burn 6th (used)').disabled).toBe(true)
  expect(pool('Sorcery points')).toBe('10 / 11')
})

test('offers no conversion at sorcerer level 1', () => {
  renderAtLevel(1)
  expect(screen.queryByRole('button', { name: /^(Fund|Burn)/ })).toBeNull()
})

test('a short rest restores sorcery points once, without asking', () => {
  renderAtLevel(5)
  tap('Fund 3rd (5)')
  tap('Short rest (2)')
  expect(pool('Sorcery points')).toBe('2 / 5')
  expect(pool('Spell points')).toBe('32 / 27')
  expect(button('Short rest (used)').disabled).toBe(true)
  tap('Long rest')
  expect(button('Short rest (2)').disabled).toBe(false)
})

test('offers no short rest below sorcerer level 5', () => {
  renderAtLevel(4)
  expect(screen.queryByRole('button', { name: /^Short rest/ })).toBeNull()
})

test('counts Innate Sorcery uses', () => {
  renderAtLevel(1)
  expect(pool('Innate Sorcery')).toBe('2 / 2')
  expect(button('Restore Innate Sorcery').disabled).toBe(true)
  tap('Use Innate Sorcery')
  tap('Use Innate Sorcery')
  expect(pool('Innate Sorcery')).toBe('0 / 2')
  expect(button('Use Innate Sorcery').disabled).toBe(true)
  tap('Restore Innate Sorcery')
  expect(pool('Innate Sorcery')).toBe('1 / 2')
})

const mode = () => screen.getByLabelText<HTMLSelectElement>('Mode')
const chooseMode = (value: string) =>
  fireEvent.change(mode(), { target: { value } })

test('switching mode asks first, then resets the character', () => {
  renderAtLevel(5)
  tap('Cast 3rd (5)')
  chooseMode('wellspring')
  expect(screen.getByRole('dialog').textContent).toContain('long rest')
  tap('Cancel')
  expect(mode().value).toBe('standard')
  expect(pool('Spell points')).toBe('22 / 27')

  chooseMode('wellspring')
  tap('Switch mode')
  expect(mode().value).toBe('wellspring')
  expect(pool('Wellspring')).toBe('32 / 32')

  tap('Cast 1st (2)')
  chooseMode('standard')
  tap('Switch mode')
  expect(pool('Spell points')).toBe('27 / 27')
  expect(pool('Sorcery points')).toBe('5 / 5')
})

test('Wellspring mode has one pool with quick spends and no conversion', () => {
  renderAtLevel(5)
  chooseMode('wellspring')
  tap('Switch mode')
  expect(screen.queryByRole('group', { name: /points$/ })).toBeNull()
  expect(screen.queryByRole('button', { name: /^(Fund|Burn)/ })).toBeNull()

  tap('Cast 3rd (5)')
  tap('Spend 1')
  tap('Spend 2')
  tap('Spend 3')
  tap('Remove 1 Wellspring point')
  expect(pool('Wellspring')).toBe('20 / 32')
  tap('Short rest (2)')
  expect(pool('Wellspring')).toBe('22 / 32')
})
