import { APPEARANCES, type Look, THEMES } from './look'

interface LookSettingsProps {
  /** Whose look it is. */
  name: string
  look: Look
  onChange: (look: Look) => void
}

/** The active character's look. Each choice applies at once. */
export function LookSettings({ name, look, onChange }: LookSettingsProps) {
  const choose = (choice: Partial<Look>) => onChange({ ...look, ...choice })
  return (
    <section>
      <h3>Look for {name}</h3>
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
        <p>
          Parchment has sigils for lightning, and a soft pulse for hit points.
        </p>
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
