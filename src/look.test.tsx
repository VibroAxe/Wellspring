import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import page from '../index.html?raw'
import { App } from './App'
import { knownLook } from './look'
import { createCharacter, field, fill, startAtLevel, tap } from './testApp'

const root = document.documentElement

/** Runs the script that index.html runs before anything is drawn. */
function openPage() {
  for (const { name } of [...root.attributes]) root.removeAttribute(name)
  const script = /<script>([\s\S]*?)<\/script>/.exec(page)?.[1]
  expect(script).toBeDefined()
  new Function(script!)()
}

beforeEach(() => {
  localStorage.clear()
  openPage()
})
afterEach(cleanup)

test('follows the device until the player chooses light or dark', () => {
  startAtLevel(1)
  expect(field('Light or dark').value).toBe('device')
  expect(root.dataset.appearance).toBe('device')
  fill('Light or dark', 'dark')
  expect(root.dataset.appearance).toBe('dark')
})

test('the choice is there from the start when the page opens again', () => {
  startAtLevel(1)
  fill('Light or dark', 'light')
  cleanup()
  openPage()
  expect(root.dataset.appearance).toBe('light')
  render(<App />)
  expect(field('Light or dark').value).toBe('light')
})

test('the player can change theme without changing light or dark', () => {
  startAtLevel(1)
  expect(field('Theme').value).toBe('upwelling')
  fill('Light or dark', 'dark')
  fill('Theme', 'parchment')
  openPage()
  expect(root.dataset).toMatchObject({ theme: 'parchment', appearance: 'dark' })
})

test('each character has a look of its own', () => {
  startAtLevel(1)
  fill('Theme', 'parchment')
  tap('New character')
  createCharacter('Ash')
  expect(root.dataset.theme).toBe('upwelling')
  fill('Light or dark', 'dark')
  tap('Play Vex')
  expect(root.dataset).toMatchObject({
    theme: 'parchment',
    appearance: 'device',
  })
  tap('Play Ash')
  expect(root.dataset).toMatchObject({ theme: 'upwelling', appearance: 'dark' })
  openPage()
  expect(root.dataset).toMatchObject({ theme: 'upwelling', appearance: 'dark' })
})

test('undo leaves the look alone', () => {
  startAtLevel(1)
  tap('Cast 1st (2)')
  fill('Theme', 'parchment')
  tap('Undo')
  expect(root.dataset.theme).toBe('parchment')
})

test('with no characters left the look is the default', () => {
  startAtLevel(1)
  fill('Theme', 'parchment')
  tap('Delete Vex')
  tap('Delete')
  expect(root.dataset.theme).toBe('upwelling')
})

test.each([undefined, null, 7, 'x', { theme: 'x', appearance: 'toString' }])(
  'a missing or damaged look (%j) becomes the default',
  (saved) => {
    expect(knownLook(saved)).toEqual({
      theme: 'upwelling',
      appearance: 'device',
    })
  },
)
