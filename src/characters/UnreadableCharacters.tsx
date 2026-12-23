import { useState } from 'react'
import { reloadPage } from '../newVersion'
import { startFresh } from './storage'

interface UnreadableCharactersProps {
  /** Saved by a later version of the app than this one. */
  newer: boolean
  onReload: () => void
}

/** Asks before wiping saved characters that could not be read. */
export function UnreadableCharacters(props: UnreadableCharactersProps) {
  const { newer, onReload } = props
  const [answer, setAnswer] = useState<'none' | 'no' | 'failed'>('none')

  // Nothing is wrong with them, so there is no offer to wipe them.
  if (newer) {
    return (
      <section>
        <h2>Wellspring needs to update</h2>
        <p>
          Your characters are safe, but they were saved by a newer version of
          the app than this one. Connect to the internet, then check again.
        </p>
        <button type="button" onClick={() => reloadPage.now()}>
          Check again
        </button>
      </section>
    )
  }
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
      <p>The data saved in this browser is damaged.</p>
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
