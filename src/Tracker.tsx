import { Fragment, type ReactNode, useState } from 'react'
import { ConfirmDialog } from './ConfirmDialog'
import {
  type Action,
  burnOutcome,
  castableSpellLevels,
  type Character,
  fundableSpellLevels,
  isHighLevelCastUsed,
  type Mode,
  newCharacter,
  overMaximum,
  type Pool,
  type Refusal,
  shortRestRecovery,
  sorceryPointMaximum,
  spellPointMaximum,
  type StandardCharacter,
  transition,
  wellspringMaximum,
} from './rules/rules'
import { ORDINALS } from './ordinals'
import {
  CAST_COST,
  INNATE_SORCERY_USES,
  MAX_SORCERER_LEVEL,
  type SpellLevel,
} from './rules/tables'
import { EXPLAINER_HASH } from './useView'

const REASONS: Record<Refusal, string> = {
  'spell-level-not-castable': 'Your sorcerer level is too low',
  'not-enough-spell-points': 'Not enough spell points',
  'not-enough-wellspring-points': 'Not enough points in the Wellspring',
  'spell-level-not-fundable': 'Your sorcerer level is too low',
  'not-enough-sorcery-points': 'Not enough sorcery points',
  'no-sorcery-points-yet': 'Sorcery points start at sorcerer level 2',
  'high-level-cast-used': 'Used until a long rest',
  'high-level-cast-not-used': 'Not used yet',
  'no-innate-sorcery-uses': 'None left until a long rest',
  'all-innate-sorcery-uses-left': 'None used yet',
  'no-short-rest-yet': 'Your sorcerer level is too low',
  'short-rest-used': 'Used until a long rest',
  'below-zero': 'Already at zero',
  'above-maximum': 'Already at the maximum',
  'invalid-sorcerer-level': 'Sorcerer level must be from 1 to 20',
  'not-in-this-mode': 'Not available in this mode',
  'already-in-this-mode': 'Already in this mode',
}

const MODES: Record<Mode, string> = {
  standard: 'Standard mode',
  wellspring: 'Wellspring mode',
}

const QUICK_SPENDS = [1, 2, 3]

const LEVELS = Array.from({ length: MAX_SORCERER_LEVEL }, (_, i) => i + 1)

export function Tracker() {
  const [character, setCharacter] = useState<Character>(() => newCharacter(1))
  const { sorcererLevel } = character
  const [burnToConfirm, setBurnToConfirm] = useState<SpellLevel | null>(null)
  const [modeToConfirm, setModeToConfirm] = useState<Mode | null>(null)

  function perform(action: Action) {
    const result = transition(character, action)
    if (result.ok) setCharacter(result.character)
  }

  function requestBurn(burner: StandardCharacter, spellLevel: SpellLevel) {
    const { lost, usesHighLevelCast } = burnOutcome(burner, spellLevel)
    if (lost > 0 || usesHighLevelCast) setBurnToConfirm(spellLevel)
    else perform({ type: 'burn', spellLevel })
  }

  // The rules decide what is allowed; a refused action is a disabled button.
  function actionButton(
    action: Action,
    children: ReactNode,
    {
      label,
      onTap = () => perform(action),
    }: { label?: string; onTap?: () => void } = {},
  ) {
    const result = transition(character, action)
    return (
      <button
        type="button"
        aria-label={label}
        disabled={!result.ok}
        title={result.ok ? undefined : REASONS[result.refusal]}
        onClick={onTap}
      >
        {children}
      </button>
    )
  }

  function poolGroup(
    pool: Pool,
    name: string,
    point: string,
    current: number,
    maximum: number,
  ) {
    return (
      <div role="group" aria-label={name}>
        <h2>{name}</h2>
        {actionButton({ type: 'adjust', pool, by: -1 }, '−', {
          label: `Remove 1 ${point}`,
        })}{' '}
        <output>
          {current} / {maximum}
        </output>{' '}
        {actionButton({ type: 'adjust', pool, by: 1 }, '+', {
          label: `Add 1 ${point}`,
        })}
      </div>
    )
  }

  const recovery = shortRestRecovery(sorcererLevel)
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
      </label>{' '}
      <label>
        Mode{' '}
        <select
          value={character.mode}
          onChange={(event) => setModeToConfirm(event.target.value as Mode)}
        >
          {Object.entries(MODES).map(([mode, name]) => (
            <option key={mode} value={mode}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {modeToConfirm && (
        <ConfirmDialog
          title={`Switch to ${MODES[modeToConfirm]}?`}
          confirmLabel="Switch mode"
          onCancel={() => setModeToConfirm(null)}
          onConfirm={() => {
            perform({ type: 'set-mode', mode: modeToConfirm })
            setModeToConfirm(null)
          }}
        >
          <p>
            This resets your character as a long rest would: every point and
            every use comes back.
          </p>
          {modeToConfirm === 'wellspring' && (
            <p>Wellspring mode is homebrew and needs your DM’s approval.</p>
          )}
        </ConfirmDialog>
      )}
      {character.mode === 'wellspring' && (
        <>
          {poolGroup(
            'wellspring',
            'Wellspring',
            'Wellspring point',
            character.wellspring,
            wellspringMaximum(sorcererLevel),
          )}
          <p>
            {QUICK_SPENDS.map((points) => (
              <Fragment key={points}>
                {actionButton(
                  { type: 'spend', points },
                  `Spend ${points}`,
                )}{' '}
              </Fragment>
            ))}
          </p>
        </>
      )}
      {character.mode === 'standard' &&
        poolGroup(
          'spellPoints',
          'Spell points',
          'spell point',
          character.spellPoints,
          spellPointMaximum(sorcererLevel),
        )}
      {overMaximum(character) > 0 && (
        <p>{overMaximum(character)} over-maximum, lost on a long rest</p>
      )}
      {character.mode === 'standard' &&
        sorceryMaximum > 0 &&
        poolGroup(
          'sorceryPoints',
          'Sorcery points',
          'sorcery point',
          character.sorceryPoints,
          sorceryMaximum,
        )}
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
      {character.mode === 'standard' && sorceryMaximum > 0 && (
        <>
          <h2>Fund</h2>
          <ul>
            {fundableSpellLevels(sorcererLevel).map((spellLevel) => (
              <li key={spellLevel}>
                {actionButton(
                  { type: 'fund', spellLevel },
                  `Fund ${ORDINALS[spellLevel]} (${CAST_COST[spellLevel]})`,
                )}
              </li>
            ))}
          </ul>

          <h2>Burn</h2>
          <ul>
            {castableSpellLevels(sorcererLevel).map((spellLevel) => {
              const used = isHighLevelCastUsed(character, spellLevel)
              const rate = `${CAST_COST[spellLevel]} for ${spellLevel}`
              return (
                <li key={spellLevel}>
                  {actionButton(
                    { type: 'burn', spellLevel },
                    `Burn ${ORDINALS[spellLevel]} (${used ? 'used' : rate})`,
                    { onTap: () => requestBurn(character, spellLevel) },
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
      {character.mode === 'standard' && burnToConfirm && (
        <ConfirmDialog
          title={`Burn ${ORDINALS[burnToConfirm]} level?`}
          confirmLabel={`Burn ${ORDINALS[burnToConfirm]}`}
          onCancel={() => setBurnToConfirm(null)}
          onConfirm={() => {
            perform({ type: 'burn', spellLevel: burnToConfirm })
            setBurnToConfirm(null)
          }}
        >
          <BurnWarning character={character} spellLevel={burnToConfirm} />
        </ConfirmDialog>
      )}
      <div role="group" aria-label="Innate Sorcery">
        <h2>Innate Sorcery</h2>
        {actionButton({ type: 'use-innate-sorcery' }, 'Use', {
          label: 'Use Innate Sorcery',
        })}{' '}
        <output>
          {character.innateSorceryUses} / {INNATE_SORCERY_USES}
        </output>{' '}
        {actionButton({ type: 'restore-innate-sorcery' }, 'Restore', {
          label: 'Restore Innate Sorcery',
        })}
      </div>
      <h2>Rest</h2>
      {recovery > 0 && (
        <p>
          {actionButton(
            { type: 'short-rest' },
            `Short rest (${character.shortRestUsed ? 'used' : recovery})`,
          )}
        </p>
      )}
      <p>{actionButton({ type: 'long-rest' }, 'Long rest')}</p>
      <a href={EXPLAINER_HASH}>About the Sorcerous Wellspring feat</a>
    </main>
  )
}

const points = (count: number, pool: 'spell' | 'sorcery') =>
  `${count} ${pool} ${count === 1 ? 'point' : 'points'}`

function BurnWarning({
  character,
  spellLevel,
}: {
  character: StandardCharacter
  spellLevel: SpellLevel
}) {
  const { cost, gained, lost, usesHighLevelCast } = burnOutcome(
    character,
    spellLevel,
  )
  const maximum = sorceryPointMaximum(character.sorcererLevel)
  return (
    <>
      {usesHighLevelCast && (
        <p>
          {`${points(cost, 'spell')} for ${points(spellLevel, 'sorcery')} is a poor rate, and it uses your ${ORDINALS[spellLevel]}-level cast until a long rest.`}
        </p>
      )}
      {lost > 0 && (
        <p>
          {`This spends ${points(cost, 'spell')}. You gain ${points(gained, 'sorcery')} and lose ${lost}, because your maximum is ${maximum}.`}
        </p>
      )}
    </>
  )
}
