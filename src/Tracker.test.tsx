import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import {
  button,
  createCharacter,
  fill,
  pool,
  startAtLevel,
  tap,
} from './testApp'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

const castButtons = () =>
  screen.getAllByRole('button', { name: /^Cast/ }).map((b) => b.ariaLabel)

test('casting spends spell points and a long rest returns them', () => {
  startAtLevel(5)
  expect(pool('Spell points')).toBe('27 / 27')
  tap('Cast 3rd (5)')
  expect(pool('Spell points')).toBe('22 / 27')
  expect(pool('Sorcery points')).toBe('5 / 5')
  tap('Long rest')
  expect(pool('Spell points')).toBe('27 / 27')
})

test('shows one cast button per castable spell level, with its cost', () => {
  startAtLevel(5)
  expect(castButtons()).toEqual([
    'Cast 1st (2)',
    'Cast 2nd (3)',
    'Cast 3rd (5)',
  ])
})

test('shows no sorcery points at sorcerer level 1', () => {
  startAtLevel(1)
  expect(pool('Spell points')).toBe('4 / 4')
  expect(screen.queryByRole('group', { name: 'Sorcery points' })).toBeNull()
})

test('disables a cast the character cannot afford and says why', () => {
  startAtLevel(1)
  tap('Cast 1st (2)')
  expect(button('Cast 1st (2)').disabled).toBe(false)
  tap('Cast 1st (2)')
  expect(button('Cast 1st (2)').disabled).toBe(true)
  expect(button('Cast 1st (2)').title).toBe('Not enough spell points')
})

test('adjusts each pool within its bounds', () => {
  startAtLevel(2)
  tap('Add 1 spell point')
  expect(pool('Spell points')).toBe('7 / 6')
  expect(button('Add 1 sorcery point').disabled).toBe(true)
  tap('Remove 1 sorcery point')
  tap('Remove 1 sorcery point')
  expect(pool('Sorcery points')).toBe('0 / 2')
  expect(button('Remove 1 sorcery point').disabled).toBe(true)
})

test('a used high-level cast looks used, not unaffordable, and can be restored', () => {
  startAtLevel(11)
  tap('Cast 6th (9)')
  expect(button('Cast 6th (used)').disabled).toBe(true)
  expect(button('Cast 6th (used)').title).toBe('Used until a long rest')
  tap('Restore 6th')
  expect(button('Cast 6th (9)').disabled).toBe(false)
  expect(pool('Spell points')).toBe('64 / 73')
  expect(screen.queryByRole('button', { name: 'Restore 6th' })).toBeNull()
})

test('a long rest restores high-level casts', () => {
  startAtLevel(11)
  tap('Cast 6th (9)')
  tap('Long rest')
  expect(button('Cast 6th (9)').disabled).toBe(false)
})

test('funding marks over-maximum spell points until a long rest', () => {
  startAtLevel(5)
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
  startAtLevel(5)
  tap('Fund 3rd (5)')
  tap('Burn 3rd (5 for 3)')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(pool('Spell points')).toBe('27 / 27')
  expect(pool('Sorcery points')).toBe('3 / 5')
})

test('a burn that would lose sorcery points can be cancelled or accepted', () => {
  startAtLevel(5)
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
  startAtLevel(11)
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
  startAtLevel(1)
  expect(screen.queryByRole('button', { name: /^(Fund|Burn)/ })).toBeNull()
})

test('a short rest restores sorcery points once, without asking', () => {
  startAtLevel(5)
  tap('Fund 3rd (5)')
  tap('Short rest (2)')
  expect(pool('Sorcery points')).toBe('2 / 5')
  expect(pool('Spell points')).toBe('32 / 27')
  expect(button('Short rest (used)').disabled).toBe(true)
  tap('Long rest')
  expect(button('Short rest (2)').disabled).toBe(false)
})

test.each(['standard', 'wellspring'])(
  'explains why there is no short rest below sorcerer level 5 in %s mode',
  (mode) => {
    const reason = 'Short rests return points from sorcerer level 5.'
    startAtLevel(4, mode)
    expect(button('Short rest').disabled).toBe(true)
    screen.getByText(reason)
    cleanup()
    localStorage.clear()
    startAtLevel(5, mode)
    expect(button('Short rest (2)').disabled).toBe(false)
    expect(screen.queryByText(reason)).toBeNull()
  },
)

test('the strip counts Innate Sorcery uses', () => {
  startAtLevel(1)
  expect(screen.queryByRole('button', { name: /^Restore/ })).toBeNull()
  tap('Use Innate Sorcery (2 of 2 left)')
  tap('Use Innate Sorcery (1 of 2 left)')
  expect(button('Use Innate Sorcery (used)').disabled).toBe(true)
  tap('Restore Innate Sorcery')
  expect(button('Use Innate Sorcery (1 of 2 left)').disabled).toBe(false)
})

test.each([
  ['standard', 'Sorcery points', '5 / 7', '7 / 7'],
  ['wellspring', 'Wellspring', '43 / 45', '45 / 45'],
])(
  'from level 7 Innate Sorcery can be paid for in %s mode',
  (mode, name, paid, full) => {
    startAtLevel(7, mode)
    tap('Use Innate Sorcery (2 of 2 left)')
    tap('Use Innate Sorcery (1 of 2 left)')
    expect(pool(name)).toBe(full)
    expect(bolt()).toBeUndefined()
    tap('Use Innate Sorcery (2 points)')
    expect(pool(name)).toBe(paid)
    expect(bolt()).toBeDefined()
    screen.getByText(/^Use Innate Sorcery: −2/)
    tap('Undo')
    expect(pool(name)).toBe(full)
  },
)

test('Wellspring mode has one pool with quick spends and no conversion', () => {
  startAtLevel(5, 'wellspring')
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

test('Standard mode has quick spends that take sorcery points', () => {
  startAtLevel(5)
  tap('Spend 3')
  expect(pool('Sorcery points')).toBe('2 / 5')
  expect(pool('Spell points')).toBe('27 / 27')
  expect(button('Spend 3').disabled).toBe(true)
  expect(button('Spend 2').disabled).toBe(false)
})

test('offers no quick spends at sorcerer level 1 in Standard mode', () => {
  startAtLevel(1)
  expect(screen.queryByRole('button', { name: /^Spend/ })).toBeNull()
})

test('the drawer opens and closes, and the strip stays', () => {
  startAtLevel(5)
  const menu = button('Menu')
  expect(menu.ariaExpanded).toBe('true')
  tap('Menu')
  expect(menu.ariaExpanded).toBe('false')
  expect(screen.queryByRole('button', { name: 'Long rest' })).toBeNull()
  tap('Cast 1st (2)')
  expect(pool('Spell points')).toBe('25 / 27')
  tap('Undo')
  expect(pool('Spell points')).toBe('27 / 27')
  tap('Menu')
  tap('Long rest')
})

test('offers used high-level casts to restore in level order', () => {
  startAtLevel(17)
  tap('Cast 9th (13)')
  tap('Cast 6th (9)')
  tap('Cast 8th (11)')
  const restores = screen.getAllByRole('button', { name: /^Restore \d/ })
  expect(restores.map((b) => b.textContent)).toEqual([
    'Restore 6th',
    'Restore 8th',
    'Restore 9th',
  ])
})

const bolt = () => document.querySelector('.trunk')?.getAttribute('d')

test('lightning strikes for each cast and each use of sorcery points', () => {
  startAtLevel(17)
  const bolts = new Set([bolt()])
  for (const name of ['Cast 1st (2)', 'Cast 1st (2)', 'Spend 2']) {
    tap(name)
    bolts.add(bolt())
  }
  tap('Fund 1st (2)')
  bolts.add(bolt())
  expect(bolts.size).toBe(5)
})

test('lightning strikes over an embedded sheet, without the glow and sparks', () => {
  startAtLevel(17)
  tap('Edit Vex')
  fill('Sheet link', 'https://example.com/vex')
  fireEvent.click(screen.getByLabelText('Show the sheet below the strip'))
  tap('Save')
  expect(document.querySelector('.spark')).not.toBeNull()
  tap('Menu')
  tap('Cast 1st (2)')
  expect(bolt()).toBeDefined()
  expect(document.querySelector('.over .sky')).not.toBeNull()
  expect(document.querySelector('.glow, .spark')).toBeNull()
})

test('Parchment has sigils, and a mightier spell lights more of them', () => {
  startAtLevel(17)
  fill('Theme', 'parchment')
  const count = (of: string) => document.querySelectorAll(of).length
  expect(count('.sigils > .sigil')).toBe(4)
  expect(count('.upwelling')).toBe(0)
  expect(count('.flares .sigil')).toBe(0)
  const lit = [
    'Cast 1st (2)',
    'Cast 4th (6)',
    'Cast 5th (7)',
    'Cast 6th (9)',
    'Cast 7th (10)',
    'Cast 8th (11)',
    'Cast 9th (13)',
  ].map((cast) => {
    tap(cast)
    return count('.flares .sigil')
  })
  expect(lit).toEqual([1, 1, 2, 2, 3, 3, 4])
  expect(bolt()).toBeUndefined()
})

test('no lightning for anything else', () => {
  startAtLevel(17)
  tap('Add 1 spell point')
  tap('Use Innate Sorcery (2 of 2 left)')
  tap('Long rest')
  tap('Undo')
  expect(bolt()).toBeUndefined()
})

test('the drawer returns to its top when a form opens or closes', () => {
  startAtLevel(5)
  const page = document.documentElement
  for (const name of ['New character', 'Cancel', 'New character']) {
    page.scrollTop = 300
    tap(name)
    expect(page.scrollTop, name).toBe(0)
  }
  page.scrollTop = 300
  createCharacter('Ash', 9, 'wellspring')
  expect(page.scrollTop).toBe(0)
  // Playing on must not move the page.
  page.scrollTop = 300
  tap('Short rest (4)')
  expect(page.scrollTop).toBe(300)
})

describe.each(['standard', 'wellspring'])('hit points in %s mode', (mode) => {
  function start() {
    startAtLevel(5, mode)
    expect(screen.queryByRole('button', { name: /^Hit points/ })).toBeNull()
    tap('Edit Vex')
    fill('Hit point maximum', '30')
    tap('Save')
  }
  const enter = (digits: string) => [...digits].forEach(tap)

  test('the pad takes damage, heals and sets temporary ones', () => {
    start()
    tap('Hit points 30 of 30')
    expect(button('Damage').disabled).toBe(true)
    enter('012')
    tap('Damage 12, leaving 18')
    tap('Hit points 18 of 30, last hit concentration DC 10')
    enter('57')
    tap('Erase')
    tap('Temp 5, leaving 18 +5')
    tap('Hit points 18 of 30, 5 temporary, last hit concentration DC 10')
    enter('4')
    tap('Heal 4, leaving 22 +5')
    expect(
      button('Hit points 22 of 30, 5 temporary, last hit concentration DC 10'),
    ).toBeTruthy()
    screen.getByText('Damage: −12 hit points (concentration DC 10)')
    tap('Undo')
    expect(
      button('Hit points 18 of 30, 5 temporary, last hit concentration DC 10'),
    ).toBeTruthy()
  })

  test('temporary ones have a number and bar of their own while they last', () => {
    start()
    const counts = () =>
      [...document.querySelectorAll('.count')].map((count) => [
        count.querySelector('.pool-value')?.textContent,
        count.querySelector<HTMLElement>('.gauge span')?.style.width,
      ])
    expect(counts()).toEqual([['30/30', '100%']])
    tap('Hit points 30 of 30')
    enter('10')
    fireEvent.click(screen.getByRole('button', { name: /^Temp/ }))
    expect(counts()).toEqual([
      ['30/30', '100%'],
      ['10/10', '100%'],
    ])
    tap('Hit points 30 of 30, 10 temporary')
    enter('4')
    fireEvent.click(screen.getByRole('button', { name: /^Damage/ }))
    expect(counts()).toEqual([
      ['30/30', '100%'],
      ['6/10', '60%'],
    ])
    tap('Hit points 30 of 30, 6 temporary, last hit concentration DC 10')
    screen.getByRole('heading', { name: 'Hit points 30/30, temp 6/10' })
    enter('12')
    fireEvent.click(screen.getByRole('button', { name: /^Damage/ }))
    expect(counts()).toEqual([['24/30', '80%']])
  })

  test('the last hit shows its concentration DC until a rest', () => {
    start()
    const shown = () =>
      document.querySelector('.hit-points .pool-name')?.textContent
    const hit = (points: string, kind = 'Damage') => {
      fireEvent.click(screen.getByRole('button', { name: /^Hit points/ }))
      enter(points)
      fireEvent.click(
        screen.getByRole('button', { name: new RegExp(`^${kind}`) }),
      )
    }
    expect(shown()).toBe('Hit points')
    hit('10', 'Temp')
    expect(shown()).toBe('Hit points')
    // Temporary hit points take some of it, but all of it counts.
    hit('27')
    expect(shown()).toBe('HP · DC 13')
    button('Hit points 13 of 30, last hit concentration DC 13')
    hit('4', 'Heal')
    tap('Cast 1st (2)')
    expect(shown()).toBe('HP · DC 13')
    hit('2')
    expect(shown()).toBe('HP · DC 10')
    tap('Undo')
    expect(shown()).toBe('HP · DC 13')
    hit('30')
    expect(shown()).toBe('Hit points')
    tap('Undo')
    tap('Long rest')
    expect(shown()).toBe('Hit points')
  })

  test('a hit flashes red and healing bursts gold, but nothing else does', () => {
    start()
    const effect = () => document.querySelector('.hurt, .burst')?.className
    const use = (points: string, name: RegExp) => {
      fireEvent.click(screen.getByRole('button', { name: /^Hit points/ }))
      enter(points)
      fireEvent.click(screen.getByRole('button', { name }))
    }
    use('3', /^Temp/)
    expect(effect()).toBeUndefined()
    use('9', /^Damage/)
    expect(effect()).toBe('hurt')
    use('2', /^Heal/)
    expect(effect()).toBe('burst')
    expect(document.querySelectorAll('.ray').length).toBeGreaterThan(15)
  })

  test('the pad takes typed digits and closes without a change', () => {
    start()
    tap('Hit points 30 of 30')
    for (const key of ['1', '2', '3', '4', 'x', 'Backspace'])
      fireEvent.keyDown(button('1'), { key })
    expect(screen.getByLabelText('Amount').textContent).toBe('12')
    tap('Close')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(button('Hit points 30 of 30')).toBeTruthy()
  })
})
