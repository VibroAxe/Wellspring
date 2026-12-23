import { useState } from 'react'
import { ConfirmDialog } from '../ConfirmDialog'
import type { Roster, SavedCharacter } from './roster'

interface CharacterListProps {
  roster: Roster
  onPlay: (id: number) => void
  onEdit: (id: number) => void
  onDelete: (id: number) => void
  onCreate: () => void
}

export function CharacterList(props: CharacterListProps) {
  const { roster, onPlay, onEdit, onDelete, onCreate } = props
  const [toDelete, setToDelete] = useState<SavedCharacter | null>(null)
  return (
    <section>
      <h3 id="characters">Characters</h3>
      <ul className="rows" aria-labelledby="characters">
        {roster.characters.map((character) => {
          const { id, name, state } = character
          return (
            <li key={id}>
              <span className="row-name">
                <strong>{name}</strong>, level {state.sorcererLevel}
                {id === roster.activeId && ' (active)'}
              </span>{' '}
              {id !== roster.activeId && (
                <>
                  <button
                    type="button"
                    aria-label={`Play ${name}`}
                    onClick={() => onPlay(id)}
                  >
                    Play
                  </button>{' '}
                </>
              )}
              <button
                type="button"
                aria-label={`Edit ${name}`}
                onClick={() => onEdit(id)}
              >
                Edit
              </button>{' '}
              <button
                type="button"
                aria-label={`Delete ${name}`}
                onClick={() => setToDelete(character)}
              >
                Delete
              </button>
            </li>
          )
        })}
      </ul>
      <button type="button" onClick={onCreate}>
        New character
      </button>
      {toDelete && (
        <ConfirmDialog
          title={`Delete ${toDelete.name}?`}
          confirmLabel="Delete"
          onCancel={() => setToDelete(null)}
          onConfirm={() => {
            onDelete(toDelete.id)
            setToDelete(null)
          }}
        >
          <p>This cannot be undone.</p>
        </ConfirmDialog>
      )}
    </section>
  )
}
