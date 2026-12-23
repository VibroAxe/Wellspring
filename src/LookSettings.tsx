import { useState } from 'react'
import { APPEARANCES, applyLook, loadLook, type Look, saveLook } from './look'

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
        <label>
          Light or dark{' '}
          <select
            value={look.appearance}
            onChange={(event) =>
              choose({ appearance: event.target.value as Look['appearance'] })
            }
          >
            {Object.entries(APPEARANCES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
