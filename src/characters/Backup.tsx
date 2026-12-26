import { useRef } from 'react'
import { mergeRosters, type Roster } from './roster'
import { readRecord, writeRecord } from './storage'

export interface LoadResult {
  /** The very same roster if nothing was added. */
  roster: Roster
  message: string
}

interface BackupProps {
  roster: Roster
  /** What came of the last load. */
  message: string | null
  onLoad: (result: LoadResult) => void
}

/** Saves the characters to a file, and adds those in a file to the ones here. */
export function Backup({ roster, message, onLoad }: BackupProps) {
  const picker = useRef<HTMLInputElement>(null)
  const empty = roster.characters.length === 0

  async function loadFile(file: File) {
    // A file that cannot be read is treated like a damaged one.
    const text = await file.text().catch(() => '')
    onLoad(addFrom(text, roster))
  }

  return (
    <section>
      <h3>Backup</h3>
      <p>
        {empty
          ? 'If you saved your characters to a file, load it here.'
          : 'Your characters are kept only in this browser. Save them to a file to keep a copy, or to move them to another device.'}
      </p>
      <div className="buttons">
        {!empty && (
          <button type="button" onClick={() => saveFile(roster)}>
            Save to a file
          </button>
        )}
        <button type="button" onClick={() => picker.current?.click()}>
          Load from a file
        </button>
      </div>
      {/* It takes any type of file: Android can grey out ones ending in .json. */}
      <input
        ref={picker}
        type="file"
        hidden
        aria-label="Backup file"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void loadFile(file)
          // So that choosing the same file again counts as a change.
          event.target.value = ''
        }}
      />
      <p role="status">{message}</p>
    </section>
  )
}

function addFrom(text: string, roster: Roster): LoadResult {
  const read = readRecord(text)
  if (!read.ok) {
    const message = read.newer
      ? 'This file was saved by a newer version of Wellspring. Reload this page to update it, then try again. Nothing has changed here.'
      : 'This file is damaged, or is not a Wellspring backup. Nothing has changed here.'
    return { roster, message }
  }
  const merged = mergeRosters(roster, read.roster)
  const { added, alreadyHere } = merged
  if (added.length + alreadyHere.length === 0) {
    return { roster, message: 'There are no characters in this file.' }
  }
  const parts = []
  if (added.length > 0) parts.push(`Added ${listOf(added)}.`)
  if (alreadyHere.length > 0) {
    parts.push(
      `${listOf(alreadyHere)} ${alreadyHere.length > 1 ? 'were' : 'was'} already here.`,
    )
  }
  return {
    roster: added.length > 0 ? merged.roster : roster,
    message: parts.join(' '),
  }
}

const listOf = (names: string[]) => new Intl.ListFormat('en-GB').format(names)

function saveFile(roster: Roster) {
  const file = new Blob([writeRecord(roster)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = `wellspring-characters-${today()}.json`
  link.click()
  // Some browsers start reading only after the click has been handled.
  window.setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}

/** By the device's clock, as 2026-01-31, so that files sort by date. */
function today() {
  const now = new Date()
  const parts = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  return parts.map((part) => String(part).padStart(2, '0')).join('-')
}
