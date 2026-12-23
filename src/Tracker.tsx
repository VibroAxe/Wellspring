import { type ReactNode, useState } from 'react'
import {
  type Action,
  castableSpellLevels,
  isHighLevelCastUsed,
  newCharacter,
  type Pool,
  type Refusal,
  sorceryPointMaximum,
  spellPointMaximum,
  transition,
} from './rules/rules'
import { ORDINALS } from './ordinals'
import { CAST_COST, MAX_SORCERER_LEVEL } from './rules/tables'
import { EXPLAINER_HASH } from './useView'

const REASONS: Record<Refusal, string> = {
  'spell-level-not-castable': 'Your sorcerer level is too low',
  'not-enough-spell-points': 'Not enough spell points',
  'high-level-cast-used': 'Used until a long rest',
  'high-level-cast-not-used': 'Not used yet',
  'below-zero': 'Already at zero',
  'above-maximum': 'Already at the maximum',
  'invalid-sorcerer-level': 'Sorcerer level must be from 1 to 20',
}

const LEVELS = Array.from({ length: MAX_SORCERER_LEVEL }, (_, i) => i + 1)

export function Tracker() {
  const [character, setCharacter] = useState(() => newCharacter(1))
  const { sorcererLevel } = character

  function perform(action: Action) {
    const result = transition(character, action)
    if (result.ok) setCharacter(result.character)
  }

  // The rules decide what is allowed; a refused action is a disabled button.
  function actionButton(action: Action, children: ReactNode, label?: string) {
    const result = transition(character, action)
    return (
      <button
        type="button"
        aria-label={label}
        disabled={!result.ok}
        title={result.ok ? undefined : REASONS[result.refusal]}
        onClick={() => perform(action)}
      >
        {children}
      </button>
    )
  }

  function poolGroup(pool: Pool, name: string, maximum: number) {
    const point = name.toLowerCase().replace(/s$/, '')
    return (
      <div role="group" aria-label={name}>
        <h2>{name}</h2>
        {actionButton(
          { type: 'adjust', pool, by: -1 },
          '−',
          `Remove 1 ${point}`,
        )}{' '}
        <output>
          {character[pool]} / {maximum}
        </output>{' '}
        {actionButton({ type: 'adjust', pool, by: 1 }, '+', `Add 1 ${point}`)}
      </div>
    )
  }

  const sorceryMaximum = sorceryPointMaximum(sorcererLevel)

  return (
    <main>
      <h1>Wellspring</h1>
      <label>
        Sorcerer level{' '}
        <select
          value={sorcererLevel}
          onChange={(event) =>
            perform({
              type: 'set-level',
              sorcererLevel: Number(event.target.value),
            })
          }
        >
          {LEVELS.map((level) => (
            <option key={level}>{level}</option>
          ))}
        </select>
      </label>

      {poolGroup(
        'spellPoints',
        'Spell points',
        spellPointMaximum(sorcererLevel),
      )}
      {sorceryMaximum > 0 &&
        poolGroup('sorceryPoints', 'Sorcery points', sorceryMaximum)}

      <h2>Cast</h2>
      <ul>
        {castableSpellLevels(sorcererLevel).map((spellLevel) => {
          const used = isHighLevelCastUsed(character, spellLevel)
          const ordinal = ORDINALS[spellLevel]
          return (
            <li key={spellLevel}>
              {actionButton(
                { type: 'cast', spellLevel },
                `Cast ${ordinal} (${used ? 'used' : CAST_COST[spellLevel]})`,
              )}{' '}
              {used &&
                actionButton(
                  { type: 'restore-high-level-cast', spellLevel },
                  `Restore ${ordinal}`,
                )}
            </li>
          )
        })}
      </ul>

      <h2>Rest</h2>
      <p>{actionButton({ type: 'long-rest' }, 'Long rest')}</p>

      <a href={EXPLAINER_HASH}>About the Sorcerous Wellspring feat</a>
    </main>
  )
}
