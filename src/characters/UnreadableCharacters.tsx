import { useState } from 'react'
import { startFresh } from './storage'

/** Asks before wiping saved characters that could not be read. */
export function UnreadableCharacters({ onReload }: { onReload: () => void }) {
  const [answer, setAnswer] = useState<'none' | 'no' | 'failed'>('none')

  if (answer !== 'none') {
    return (
      <section>
        <h2>Your characters could not be read</h2>
        <p>
          {answer === 'failed' &&
            'A copy could not be made, so nothing was wiped. '}
          Nothing has been changed: the saved data is still in this browser.
        </p>
        <button type="button" onClick={() => setAnswer('none')}>
          Try again
        </button>
      </section>
    )
  }
  return (
    <section>
      <h2>Your characters could not be read</h2>
      <p>
        The data saved in this browser is damaged, or was saved by a newer
        version of the app.
      </p>
      <p>
        Do you want to wipe it and start fresh? A copy of the damaged data will
        be kept in this browser, but the app cannot open it.
      </p>
      <div className="buttons">
        <button type="button" onClick={() => setAnswer('no')}>
          No, leave them
        </button>{' '}
        <button
          type="button"
          onClick={() => (startFresh() ? onReload() : setAnswer('failed'))}
        >
          Yes, start fresh
        </button>
      </div>
    </section>
  )
}
