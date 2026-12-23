import { useState } from 'react'
import { ActionButton, type ActionProps } from './ActionButton'
import type { HistoryEntry } from './characters/roster'
import { ConfirmDialog } from './ConfirmDialog'
import { ORDINALS } from './ordinals'
import { points } from './points'
import {
  burnOutcome,
  castableSpellLevels,
  fundableSpellLevels,
  isHighLevelCastUsed,
  overMaximum,
  type Pool,
  shortRestRecovery,
  sorceryPointMaximum,
  type StandardCharacter,
} from './rules/rules'
import {
  CAST_COST,
  HIGH_LEVELS,
  INNATE_SORCERY_USES,
  SHORT_REST_SORCERER_LEVEL,
  SORCERY_POINTS_SORCERER_LEVEL,
  type SpellLevel,
} from './rules/tables'

const LOG_LENGTH = 10

interface PlayPanelsProps extends ActionProps {
  history: readonly HistoryEntry[]
}

/** The drawer's controls for play that are not needed every turn. */
export function PlayPanels({ history, ...actionProps }: PlayPanelsProps) {
  const { character } = actionProps
  const { sorcererLevel, shortRestUsed } = character
  const recovery = shortRestRecovery(sorcererLevel)
  const over = overMaximum(character)

  return (
    <>
      <section>
        <h3>Rest</h3>
        <div className="buttons">
          <ActionButton
            {...actionProps}
            action={{ type: 'long-rest' }}
            className="primary"
          >
            Long rest
          </ActionButton>
          <ActionButton {...actionProps} action={{ type: 'short-rest' }}>
            Short rest
            {recovery > 0 && ` (${shortRestUsed ? 'used' : recovery})`}
          </ActionButton>
        </div>
        {recovery === 0 && (
          <p>
            Short rests return points from sorcerer level{' '}
            {SHORT_REST_SORCERER_LEVEL}.
          </p>
        )}
      </section>

      <section>
        <h3>Innate Sorcery</h3>
        <div role="group" aria-label="Innate Sorcery" className="counter">
          <ActionButton
            {...actionProps}
            action={{ type: 'use-innate-sorcery' }}
            label="Use Innate Sorcery"
          >
            Use
          </ActionButton>
          <output>
            {character.innateSorceryUses} / {INNATE_SORCERY_USES}
          </output>
          <ActionButton
            {...actionProps}
            action={{ type: 'restore-innate-sorcery' }}
            label="Restore Innate Sorcery"
          >
            Restore
          </ActionButton>
        </div>
      </section>

      {character.mode === 'standard' &&
        sorcererLevel >= SORCERY_POINTS_SORCERER_LEVEL && (
          <Conversion {...actionProps} character={character} />
        )}

      <section>
        <h3>Adjust</h3>
        {over > 0 && <p>{over} over-maximum, lost on a long rest</p>}
        {character.mode === 'wellspring' ? (
          <Adjust {...actionProps} pool="wellspring" point="Wellspring point" />
        ) : (
          <>
            <Adjust {...actionProps} pool="spellPoints" point="spell point" />
            {sorceryPointMaximum(character) > 0 && (
              <Adjust
                {...actionProps}
                pool="sorceryPoints"
                point="sorcery point"
              />
            )}
          </>
        )}
        {character.usedHighLevelCasts.length > 0 && (
          <div className="buttons">
            {HIGH_LEVELS.filter((level) =>
              isHighLevelCastUsed(character, level),
            ).map((spellLevel) => (
              <ActionButton
                key={spellLevel}
                {...actionProps}
                action={{ type: 'restore-high-level-cast', spellLevel }}
              >
                Restore {ORDINALS[spellLevel]}
              </ActionButton>
            ))}
          </div>
        )}
      </section>

      <section>
        <h3 id="log">Log</h3>
        <ul aria-labelledby="log" className="rows">
          {history
            .slice(-LOG_LENGTH)
            .reverse()
            .map(({ label }, index) => (
              <li key={history.length - index}>{label}</li>
            ))}
        </ul>
        {history.length === 0 && <p>Nothing yet.</p>}
      </section>
    </>
  )
}

function Adjust({
  pool,
  point,
  ...actionProps
}: ActionProps & { pool: Pool; point: string }) {
  return (
    <div className="counter">
      <ActionButton
        {...actionProps}
        action={{ type: 'adjust', pool, by: -1 }}
        label={`Remove 1 ${point}`}
      >
        −1
      </ActionButton>
      <span className="counter-name">{point}s</span>
      <ActionButton
        {...actionProps}
        action={{ type: 'adjust', pool, by: 1 }}
        label={`Add 1 ${point}`}
      >
        +1
      </ActionButton>
    </div>
  )
}

function Conversion({
  character,
  onAction,
}: ActionProps & { character: StandardCharacter }) {
  const [burnToConfirm, setBurnToConfirm] = useState<SpellLevel | null>(null)
  const { sorcererLevel } = character

  function requestBurn(spellLevel: SpellLevel) {
    const { lost, usesHighLevelCast } = burnOutcome(character, spellLevel)
    if (lost > 0 || usesHighLevelCast) setBurnToConfirm(spellLevel)
    else onAction({ type: 'burn', spellLevel })
  }

  return (
    <>
      <section>
        <h3>Fund</h3>
        <p>Sorcery points into the same number of spell points.</p>
        <div className="levels">
          {fundableSpellLevels(sorcererLevel).map((spellLevel) => {
            const cost = CAST_COST[spellLevel]
            return (
              <ActionButton
                key={spellLevel}
                character={character}
                onAction={onAction}
                action={{ type: 'fund', spellLevel }}
                label={`Fund ${ORDINALS[spellLevel]} (${cost})`}
              >
                <b>{ORDINALS[spellLevel]}</b>
                <small>{cost}</small>
              </ActionButton>
            )
          })}
        </div>
      </section>

      <section>
        <h3>Burn</h3>
        <p>Spell points into fewer sorcery points.</p>
        <div className="levels">
          {castableSpellLevels(sorcererLevel).map((spellLevel) => {
            const used = isHighLevelCastUsed(character, spellLevel)
            const rate = used
              ? 'used'
              : `${CAST_COST[spellLevel]} for ${spellLevel}`
            return (
              <ActionButton
                key={spellLevel}
                character={character}
                onAction={onAction}
                action={{ type: 'burn', spellLevel }}
                label={`Burn ${ORDINALS[spellLevel]} (${rate})`}
                className={used ? 'used' : undefined}
                onTap={() => requestBurn(spellLevel)}
              >
                <b>{ORDINALS[spellLevel]}</b>
                <small>{rate}</small>
              </ActionButton>
            )
          })}
        </div>
      </section>

      {burnToConfirm && (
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
    </>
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
