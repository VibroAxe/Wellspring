import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { newCharacter } from '../rules/rules'
import { perform } from './history'
import { addCharacter, EMPTY_ROSTER, updateCharacter } from './roster'
import { load, RECORD_KEY, save, startFresh } from './storage'

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

const two = addCharacter(
  addCharacter(EMPTY_ROSTER, {
    name: 'Ash',
    sheetLink: 'https://example.com/ash',
    embedSheet: true,
    state: {
      ...newCharacter(11),
      spellPoints: 80,
      usedHighLevelCasts: [6],
      shortRestUsed: true,
      innateSorceryUses: 0,
    },
  }),
  {
    name: 'Bryn',
    sheetLink: '',
    embedSheet: false,
    state: newCharacter(5, 'wellspring'),
  },
)

const roster = updateCharacter(
  two,
  1,
  perform(two.characters[0]!, { type: 'cast', spellLevel: 2 }),
)

test('loads an empty roster when nothing has been saved', () => {
  expect(load()).toEqual({ ok: true, roster: EMPTY_ROSTER })
})

test('loads what was saved', () => {
  expect(save(roster)).toBe(true)
  expect(load()).toEqual({ ok: true, roster })
})

test('the record carries a schema version', () => {
  save(roster)
  expect(JSON.parse(localStorage.getItem(RECORD_KEY)!)).toMatchObject({
    version: 7,
  })
})

test.each([1, 2])('version %i characters load whole', (version) => {
  // JSON leaves out what is undefined, as records did before each was added.
  const older = JSON.stringify({ version, ...roster }, (key, value: unknown) =>
    key === 'luck' ||
    key === 'tidesOfChaos' ||
    key === 'hitPoints' ||
    (key === 'look' && version < 2)
      ? undefined
      : value,
  )
  localStorage.setItem(RECORD_KEY, older)
  expect(load()).toEqual({ ok: true, roster })
})

test('version 3 temporary hit points count as all those gained', () => {
  const hurt = perform(roster.characters[1]!, {
    type: 'set-hit-point-maximum',
    maximum: 30,
  })
  const saved = updateCharacter(
    roster,
    2,
    perform(hurt, { type: 'set-temporary-hit-points', points: 5 }),
  )
  localStorage.setItem(
    RECORD_KEY,
    JSON.stringify({ version: 3, ...saved }, (key, value: unknown) =>
      key === 'temporaryMaximum' || key === 'luck' || key === 'tidesOfChaos'
        ? undefined
        : value,
    ),
  )
  expect(load()).toEqual({ ok: true, roster: saved })
})

test('version 4 characters load whole, without Tides of Chaos', () => {
  const ash = perform(roster.characters[0]!, {
    type: 'set-hit-point-maximum',
    maximum: 30,
  })
  const temporary = { type: 'set-temporary-hit-points', points: 5 } as const
  const hit = { type: 'damage', points: 2 } as const
  const saved = updateCharacter(
    roster,
    1,
    [temporary, hit].reduce(perform, ash),
  )
  localStorage.setItem(
    RECORD_KEY,
    JSON.stringify({ version: 4, ...saved }, (key, value: unknown) =>
      key === 'luck' || key === 'tidesOfChaos' ? undefined : value,
    ),
  )
  expect(load()).toEqual({ ok: true, roster: saved })
})

test('version 5 characters load whole, without luck points', () => {
  const saved = updateCharacter(
    roster,
    1,
    [
      { type: 'set-tides-of-chaos', tracked: true } as const,
      { type: 'use-tides-of-chaos' } as const,
    ].reduce(perform, roster.characters[0]!),
  )
  localStorage.setItem(
    RECORD_KEY,
    JSON.stringify({ version: 5, ...saved }, (key, value: unknown) =>
      key === 'luck' ? undefined : value,
    ),
  )
  expect(load()).toEqual({ ok: true, roster: saved })
})

test('version 6 characters load whole, with the luck points they had', () => {
  const saved = updateCharacter(
    roster,
    1,
    [
      { type: 'set-luck', maximum: 3 } as const,
      { type: 'use-luck' } as const,
    ].reduce(perform, roster.characters[0]!),
  )
  localStorage.setItem(RECORD_KEY, JSON.stringify({ version: 6, ...saved }))
  expect(load()).toEqual({ ok: true, roster: saved })
})

test('a guess at the luck points is saved without a number', () => {
  const saved = updateCharacter(
    roster,
    1,
    perform(roster.characters[0]!, { type: 'set-luck', maximum: 'guess' }),
  )
  save(saved)
  expect(localStorage.getItem(RECORD_KEY)).toContain('"maximum":"guess"')
  expect(load()).toEqual({ ok: true, roster: saved })
})

test('a character with a damaged look still loads', () => {
  const [ash, bryn] = JSON.parse(JSON.stringify(roster.characters))
  ash.look = { theme: 'gone', appearance: 'dark' }
  localStorage.setItem(
    RECORD_KEY,
    JSON.stringify({ version: 7, activeId: 2, characters: [ash, bryn] }),
  )
  expect(load()).toMatchObject({
    ok: true,
    roster: {
      characters: [
        { name: 'Ash', look: { theme: 'upwelling', appearance: 'dark' } },
        { name: 'Bryn' },
      ],
    },
  })
})

describe('an unreadable record', () => {
  const saved = JSON.stringify({ version: 7, ...roster })
  type LooseCharacter = Record<string, unknown> & {
    state: Record<string, unknown>
  }
  interface LooseRecord {
    version: unknown
    activeId: unknown
    characters: [LooseCharacter, LooseCharacter]
  }
  const altered = (change: (record: LooseRecord) => void) => {
    const record: LooseRecord = JSON.parse(saved)
    change(record)
    return JSON.stringify(record)
  }

  test.each<[string, string]>([
    ['is not JSON', '{"version":7,'],
    ['is not an object', 'null'],
    ['has an unknown version', altered((r) => (r.version = 0))],
    ['has no characters', '{"version":7,"activeId":null}'],
    ['has no such active character', altered((r) => (r.activeId = 99))],
    ['repeats an id', altered((r) => (r.characters[0].id = 2))],
    ['has a blank name', altered((r) => (r.characters[0].name = ' '))],
    [
      'has an unsafe sheet link',
      altered((r) => (r.characters[0].sheetLink = 'javascript:alert(1)')),
    ],
    [
      'does not say whether to embed the sheet',
      altered((r) => (r.characters[0].embedSheet = 'yes')),
    ],
    [
      'has an impossible sorcerer level',
      altered((r) => (r.characters[0].state.sorcererLevel = 21)),
    ],
    [
      'has an unknown mode',
      altered((r) => (r.characters[0].state.mode = 'other')),
    ],
    [
      'has points that are not a number',
      altered((r) => (r.characters[0].state.spellPoints = '80')),
    ],
    [
      'has negative points',
      altered((r) => (r.characters[0].state.spellPoints = -1)),
    ],
    [
      'has too many sorcery points',
      altered((r) => (r.characters[0].state.sorceryPoints = 12)),
    ],
    [
      'has too many Wellspring points',
      altered((r) => (r.characters[1].state.wellspring = 33)),
    ],
    [
      'has a broken maximum bonus',
      altered((r) => (r.characters[0].state.maximumBonus = null)),
    ],
    [
      'has an impossible high-level cast',
      altered((r) => (r.characters[0].state.usedHighLevelCasts = [3])),
    ],
    ['has no history', altered((r) => (r.characters[0].history = null))],
    [
      'has a broken state in its history',
      altered((r) => (r.characters[0].history = [{ label: 'x', before: {} }])),
    ],
    [
      'has more hit points than the maximum',
      altered(
        (r) =>
          (r.characters[0].state.hitPoints = {
            maximum: 30,
            current: 31,
            temporary: 0,
            temporaryMaximum: 0,
          }),
      ),
    ],
    [
      'has too many Innate Sorcery uses',
      altered((r) => (r.characters[0].state.innateSorceryUses = 3)),
    ],
  ])('is reported, not changed, when it %s', (_why, record) => {
    localStorage.setItem(RECORD_KEY, record)
    expect(load()).toEqual({ ok: false, newer: false })
    expect(localStorage.getItem(RECORD_KEY)).toBe(record)
  })

  test('is told apart when a newer version of the app saved it', () => {
    localStorage.setItem(RECORD_KEY, '{"version":8,"anything":true}')
    expect(load()).toEqual({ ok: false, newer: true })
  })

  test('is copied before starting fresh, without replacing earlier copies', () => {
    for (const record of ['broken once', 'broken twice']) {
      localStorage.setItem(RECORD_KEY, record)
      expect(startFresh()).toBe(true)
      expect(load()).toEqual({ ok: true, roster: EMPTY_ROSTER })
    }
    const kept = Object.values({ ...localStorage })
    expect(kept.sort()).toEqual(['broken once', 'broken twice'])
  })

  test('is not wiped if the copy cannot be made', () => {
    localStorage.setItem(RECORD_KEY, 'broken')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError')
    })
    expect(startFresh()).toBe(false)
    expect(localStorage.getItem(RECORD_KEY)).toBe('broken')
  })
})

test('reports a failed save', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError')
  })
  expect(save(roster)).toBe(false)
})
