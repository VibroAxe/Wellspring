import { act, cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { App } from './App'

beforeEach(() => {
  window.location.hash = ''
  localStorage.clear()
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

test('the explainer takes its tables from the rules', () => {
  window.location.hash = '#/explainer'
  render(<App />)
  const table = (name: string) =>
    within(screen.getByRole('table', { name }))
      .getAllByRole('row')
      .slice(1)
      .map((row) => [...row.children].map((cell) => cell.textContent).join(' '))
  expect(table('Wellspring by sorcerer level')).toEqual([
    '1 4 1st',
    '2 8 1st',
    '3 17 2nd',
    '4 21 2nd',
    '5 32 3rd',
    '6 38 3rd',
    '7 45 4th',
    '8 52 4th',
    '9 66 5th',
    '10 74 5th',
    '11 84 6th',
    '12 85 6th',
    '13 96 7th',
    '14 97 7th',
    '15 109 8th',
    '16 110 8th',
    '17 124 9th',
    '18 132 9th',
    '19 142 9th',
    '20 153 9th',
  ])
  expect(table('Cost to cast')).toEqual([
    '1st 2',
    '2nd 3',
    '3rd 5',
    '4th 6',
    '5th 7',
    '6th 9',
    '7th 10',
    '8th 11',
    '9th 13',
  ])
  expect(table('Where the number comes from')).toEqual([
    '3 14 3 17',
    '5 27 5 32',
    '10 64 10 74',
    '20 133 20 153',
  ])
  expect(table('High-level casts')).toEqual([
    '6th 9 11',
    '7th 10 13',
    '8th 11 15',
    '9th 13 17',
  ])
  expect(table('Sorcery points into spell points')).toEqual([
    '1st 2 2 2',
    '2nd 3 3 3',
    '3rd 5 5 5',
    '4th 6 6 7',
    '5th 7 7 9',
  ])
  expect(table('Spell points into sorcery points')).toEqual([
    '1st 2 1',
    '2nd 3 2',
    '3rd 5 3',
    '4th 6 4',
    '5th 7 5',
    '6th 9 6',
    '7th 10 7',
    '8th 11 8',
    '9th 13 9',
  ])
})

test('the explainer stands on its own', () => {
  window.location.hash = '#/explainer'
  render(<App />)
  expect(document.title).toBe('Sorcerous Wellspring')
  const text = screen.getByRole('main').textContent
  expect(text).toContain('Requires your DM’s approval')
  for (const rule of [
    'One Wellspring',
    'Casting',
    'Metamagic and sorcery',
    'Font of Magic',
    'Rests',
  ]) {
    screen.getByRole('heading', { name: rule })
  }
  expect(text).toContain('This feat replaces your Font of Magic feature')
  expect(text).not.toContain('at a table using the Spell Points variant')
  screen.getByRole('heading', { name: 'For the DM: playing with the feat' })
  // A worked example, at sorcerer level 5.
  expect(text).toContain('starts the day with 32 points')
  expect(text).toContain('leaves 27')
  expect(text).toContain('leaves 25')
  expect(text).toContain('back up to 27')
  expect(text).toContain('Unofficial fan content')
})

test('the title follows the view', () => {
  render(<App />)
  expect(document.title).toBe('Wellspring')
})
