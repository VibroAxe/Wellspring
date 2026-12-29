import type { ReactNode } from 'react'
import {
  type Action,
  type Character,
  type Refusal,
  transition,
} from './rules/rules'

const REASONS: Record<Refusal, string> = {
  'spell-level-not-castable': 'Your sorcerer level is too low',
  'not-enough-spell-points': 'Not enough spell points',
  'not-enough-wellspring-points': 'Not enough points in the Wellspring',
  'spell-level-not-fundable': 'Your sorcerer level is too low',
  'not-enough-sorcery-points': 'Not enough sorcery points',
  'no-sorcery-points-yet': 'Sorcery points start at sorcerer level 2',
  'high-level-cast-used': 'Used until a long rest',
  'high-level-cast-not-used': 'Not used yet',
  'no-innate-sorcery-uses': 'None left until a long rest',
  'all-innate-sorcery-uses-left': 'None used yet',
  'no-tides-of-chaos': 'Not tracked for this character',
  'tides-of-chaos-used': 'Used until you cast a spell or take a long rest',
  'no-luck': 'Not tracked for this character',
  'no-luck-left': 'None left until a long rest',
  'invalid-luck': 'Luck points must be 1 or more',
  'no-short-rest-yet': 'Your sorcerer level is too low',
  'short-rest-used': 'Used until a long rest',
  'below-zero': 'Already at zero',
  'above-maximum': 'Already at the maximum',
  'invalid-sorcerer-level': 'Sorcerer level must be from 1 to 20',
  'not-in-this-mode': 'Not available in this mode',
  'already-in-this-mode': 'Already in this mode',
  'invalid-maximum-bonus': 'A maximum bonus must be a whole number',
  'invalid-hit-point-maximum': 'A hit point maximum must be 1 or more',
  'invalid-amount': 'Enter an amount first',
  'no-hit-points': 'No hit point maximum is set',
}

export interface ActionProps {
  character: Character
  onAction: (action: Action) => void
}

interface ActionButtonProps extends ActionProps {
  action: Action
  /** The full name, where what is shown is shorter. */
  label?: string
  className?: string
  /** Replaces performing the action, to ask first. */
  onTap?: () => void
  children: ReactNode
}

/** The rules decide what is allowed; a refused action is a disabled button. */
export function ActionButton(props: ActionButtonProps) {
  const { character, onAction, action, label, className, onTap } = props
  const result = transition(character, action)
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      disabled={!result.ok}
      title={result.ok ? undefined : REASONS[result.refusal]}
      onClick={onTap ?? (() => onAction(action))}
    >
      {props.children}
    </button>
  )
}
