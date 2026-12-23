import { Fragment, type ReactNode, useState } from 'react'
import { ConfirmDialog } from './ConfirmDialog'
import {
  type Action,
  burnOutcome,
  castableSpellLevels,
  fundableSpellLevels,
  isHighLevelCastUsed,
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
  SORCERY_POINTS_SORCERER_LEVEL,
  type SpellLevel,
} from './rules/tables'
import type { SavedCharacter } from './characters/roster'
import { MODES } from './modes'
import { points } from './points'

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
  'invalid-maximum-bonus': 'A maximum bonus must be a whole number',
}

const QUICK_SPENDS = [1, 2, 3]

const LOG_LENGTH = 10

interface TrackerProps {
  character: SavedCharacter
  onAction: (action: Action) => void
  onUndo: () => void
}

export function Tracker({
  character: { name, state: character, history },
  onAction,
  onUndo,
}: TrackerProps) {
  const { sorcererLevel } = character
  const [burnToConfirm, setBurnToConfirm] = useState<SpellLevel | null>(null)

  function requestBurn(burner: StandardCharacter, spellLevel: SpellLevel) {
    const { lost, usesHighLevelCast } = burnOutcome(burner, spellLevel)
    if (lost > 0 || usesHighLevelCast) setBurnToConfirm(spellLevel)
    else onAction({ type: 'burn', spellLevel })
  }

  // The rules decide what is allowed; a refused action is a disabled button.
  function actionButton(
    action: Action,
    children: ReactNode,
    {
      label,
      onTap = () => onAction(action),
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
        <h3>{name}</h3>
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
  const sorceryMaximum = sorceryPointMaximum(character)

  return (
    <section>
      <h2>
        {name}, level {sorcererLevel}, {MODES[character.mode]}
      </h2>

      <p>
        <button
          type="button"
          disabled={history.length === 0}
          title={history.at(-1)?.label ?? 'Nothing to undo'}
          onClick={onUndo}
        >
          Undo
        </button>
      </p>
      {character.mode === 'wellspring' && (
        <>
          {poolGroup(
            'wellspring',
            'Wellspring',
            'Wellspring point',
            character.wellspring,
            wellspringMaximum(character),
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
          spellPointMaximum(character),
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
      <h3>Cast</h3>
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
      {character.mode === 'standard' &&
        sorcererLevel >= SORCERY_POINTS_SORCERER_LEVEL && (
          <>
            <h3>Fund</h3>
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

            <h3>Burn</h3>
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
            onAction({ type: 'burn', spellLevel: burnToConfirm })
            setBurnToConfirm(null)
          }}
        >
          <BurnWarning character={character} spellLevel={burnToConfirm} />
        </ConfirmDialog>
      )}
      <div role="group" aria-label="Innate Sorcery">
        <h3>Innate Sorcery</h3>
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
      <h3>Rest</h3>
      {recovery > 0 && (
        <p>
          {actionButton(
            { type: 'short-rest' },
            `Short rest (${character.shortRestUsed ? 'used' : recovery})`,
          )}
        </p>
      )}
      <p>{actionButton({ type: 'long-rest' }, 'Long rest')}</p>

      <h3 id="log">Log</h3>
      <ul aria-labelledby="log">
        {history
          .slice(-LOG_LENGTH)
          .reverse()
          .map(({ label }, index) => (
            <li key={history.length - index}>{label}</li>
          ))}
      </ul>
    </section>
  )
}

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
  const maximum = sorceryPointMaximum(character)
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
