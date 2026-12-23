import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { App } from './App'

beforeEach(() => {
  window.location.hash = ''
})
afterEach(cleanup)

const heading = () => screen.getByRole('heading', { level: 1 }).textContent

test('shows the tracker by default', () => {
  render(<App />)
  expect(heading()).toBe('Wellspring')
})

test('shows the explainer at its own hash address', () => {
  window.location.hash = '#/explainer'
  render(<App />)
  expect(heading()).toBe('Sorcerous Wellspring')
})

test('shows the tracker at an unknown hash address', () => {
  window.location.hash = '#/nowhere'
  render(<App />)
  expect(heading()).toBe('Wellspring')
})

test('follows the hash address as it changes', () => {
  render(<App />)
  act(() => {
    window.location.hash = '#/explainer'
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
  expect(heading()).toBe('Sorcerous Wellspring')
})
