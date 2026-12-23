import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import page from '../index.html?raw'
import { App } from './App'
import { loadLook, LOOK_KEY } from './look'
import { field, fill, startAtLevel } from './testApp'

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
  expect(root.dataset.appearance).toBeUndefined()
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

test.each(['', 'not JSON', 'null', '7', '{"appearance":"toString"}'])(
  'a damaged setting (%j) falls back to the device',
  (saved) => {
    localStorage.setItem(LOOK_KEY, saved)
    openPage()
    expect(loadLook().appearance).toBe('device')
  },
)
