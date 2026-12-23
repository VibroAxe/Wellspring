import { useState } from 'react'
import {
  APPEARANCES,
  applyLook,
  loadLook,
  type Look,
  saveLook,
  THEMES,
} from './look'

/** Applies each choice at once, and remembers it in this browser. */
export function LookSettings() {
  const [look, setLook] = useState(loadLook)

  function choose(choice: Partial<Look>) {
    const chosen = { ...look, ...choice }
    setLook(chosen)
    applyLook(chosen)
    saveLook(chosen)
  }

  return (
    <section>
      <h3>Look</h3>
      <div className="form">
        <Choice
          label="Theme"
          options={THEMES}
          value={look.theme}
          onChoose={(theme) => choose({ theme })}
        />
        <Choice
          label="Light or dark"
          options={APPEARANCES}
          value={look.appearance}
          onChoose={(appearance) => choose({ appearance })}
        />
      </div>
      {look.theme === 'parchment' && (
        <p>Parchment is a quiet page: no lightning, glow or sparks.</p>
      )}
    </section>
  )
}

interface ChoiceProps<T extends string> {
  label: string
  options: Record<T, string>
  value: T
  onChoose: (value: T) => void
}

function Choice<T extends string>(props: ChoiceProps<T>) {
  const { label, options, value, onChoose } = props
  return (
    <label>
      {label}{' '}
      <select
        value={value}
        onChange={(event) => onChoose(event.target.value as T)}
      >
        {Object.entries<string>(options).map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}
