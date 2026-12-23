import { type KeyboardEvent, useState } from 'react'
import { ActionButton, type ActionProps } from './ActionButton'
import { Dialog } from './Dialog'
import { type Action, type HitPoints, transition } from './rules/rules'

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const
const MOST_DIGITS = 3

interface HitPointPadProps extends ActionProps {
  hitPoints: HitPoints
  onClose: () => void
}

/** Enter an amount, then say what it does. One tap finishes and closes. */
export function HitPointPad(props: HitPointPadProps) {
  const { character, onAction, hitPoints, onClose } = props
  const [entered, setEntered] = useState('')

  // No leading zeros, so that an empty entry is the only zero.
  const press = (digit: string) =>
    setEntered((old) =>
      old.length === MOST_DIGITS || (old === '' && digit === '0')
        ? old
        : old + digit,
    )
  const erase = () => setEntered((old) => old.slice(0, -1))

  function onKeyDown(event: KeyboardEvent) {
    if (/^\d$/.test(event.key)) press(event.key)
    else if (event.key === 'Backspace') erase()
  }

  const points = Number(entered)
  const actionButton = (action: Action, label: string, className: string) => {
    const result = transition(character, action)
    const after = result.ok ? result.character.hitPoints : null
    return (
      <ActionButton
        character={character}
        action={action}
        className={className}
        label={
          after ? `${label} ${points}, leaving ${total(after)}` : undefined
        }
        onAction={(chosen) => {
          onAction(chosen)
          onClose()
        }}
      >
        <b>{label}</b> <small>{after ? `→ ${total(after)}` : '\u00a0'}</small>
      </ActionButton>
    )
  }

  return (
    <Dialog title={title(hitPoints)} className="pad" onClose={onClose}>
      <div className="pad-body" onKeyDown={onKeyDown}>
        <output aria-label="Amount">{entered || '0'}</output>
        <div className="keys">
          {DIGITS.map((digit) => (
            <button key={digit} type="button" onClick={() => press(digit)}>
              {digit}
            </button>
          ))}
          <button type="button" onClick={onClose}>
            Close
          </button>
          <button type="button" onClick={() => press('0')}>
            0
          </button>
          <button type="button" aria-label="Erase" onClick={erase}>
            ⌫
          </button>
        </div>
        <div className="pad-actions">
          {actionButton({ type: 'damage', points }, 'Damage', 'damage')}
          {actionButton({ type: 'heal', points }, 'Heal', 'heal')}
          {actionButton(
            { type: 'set-temporary-hit-points', points },
            'Temp',
            '',
          )}
        </div>
      </div>
    </Dialog>
  )
}

/** Such as "38" or "38 +5", with the temporary ones after. */
const total = ({ current, temporary }: HitPoints) =>
  temporary > 0 ? `${current} +${temporary}` : String(current)

const title = (hitPoints: HitPoints) => {
  const { current, maximum, temporary, temporaryMaximum } = hitPoints
  const main = `Hit points ${current}/${maximum}`
  return temporary > 0 ? `${main}, temp ${temporary}/${temporaryMaximum}` : main
}
