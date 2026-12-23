// Drives the rendered app the way a player would, for the interface tests.
import { fireEvent, render, screen, within } from '@testing-library/react'
import { App } from './App'

// An open dialog is modal, so nothing outside it can be reached.
const reachable = () => {
  const dialog = screen.queryByRole('dialog')
  return dialog ? within(dialog) : screen
}

export const button = (name: string) =>
  reachable().getByRole<HTMLButtonElement>('button', { name })

export const tap = (name: string) => fireEvent.click(button(name))

export const field = (label: string) =>
  screen.getByLabelText<HTMLInputElement | HTMLSelectElement>(label)

export const fill = (label: string, value: string) =>
  fireEvent.change(field(label), { target: { value } })

export const pool = (name: string) =>
  screen.getByRole('group', { name }).querySelector('output')?.textContent

export function createCharacter(name: string, level = 1, mode = 'standard') {
  fill('Name', name)
  fill('Sorcerer level', String(level))
  fill('Mode', mode)
  tap('Create character')
}

export function startAtLevel(level: number, mode = 'standard') {
  render(<App />)
  createCharacter('Vex', level, mode)
}
