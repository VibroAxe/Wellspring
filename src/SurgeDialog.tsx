import { Dialog } from './Dialog'

/** Pops up after a cast that calls for a roll. A tap outside closes it too. */
export function SurgeDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog
      title="Wild Magic Surge!"
      className="surge"
      onClose={onClose}
      onTapOutside={onClose}
    >
      <p>Tides of Chaos is back. Roll on the Wild Magic Surge table.</p>
      <button type="button" className="primary" onClick={onClose}>
        Got it
      </button>
    </Dialog>
  )
}
