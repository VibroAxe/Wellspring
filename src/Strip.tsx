import { ActionButton, type ActionProps } from './ActionButton'
import { ORDINALS } from './ordinals'
import {
  castableSpellLevels,
  isHighLevelCastUsed,
  overMaximum,
  sorceryPointMaximum,
  spellPointMaximum,
  wellspringMaximum,
} from './rules/rules'
import { CAST_COST } from './rules/tables'

const QUICK_SPENDS = [1, 2, 3]

interface StripProps extends ActionProps {
  /** The log's label for the last action, if there is one to undo. */
  lastAction: string | undefined
  onUndo: () => void
  drawerOpen: boolean
  onToggleDrawer: () => void
}

/** The always-visible bar: what is needed every turn, and nothing else. */
export function Strip(props: StripProps) {
  const { character, onAction, lastAction, onUndo } = props
  const { drawerOpen, onToggleDrawer } = props
  const actionProps = { character, onAction }
  // Only a Standard mode character without sorcery points has nothing to spend.
  const canSpend =
    character.mode === 'wellspring' || sorceryPointMaximum(character) > 0

  return (
    <header className="strip">
      <div className="pools">
        {character.mode === 'wellspring' ? (
          <PoolGauge
            name="Wellspring"
            current={character.wellspring}
            maximum={wellspringMaximum(character)}
          />
        ) : (
          <>
            <PoolGauge
              name="Spell points"
              current={character.spellPoints}
              maximum={spellPointMaximum(character)}
              over={overMaximum(character)}
            />
            {canSpend && (
              <PoolGauge
                name="Sorcery points"
                current={character.sorceryPoints}
                maximum={sorceryPointMaximum(character)}
              />
            )}
          </>
        )}
      </div>
      <button
        type="button"
        className="icon"
        aria-label="Undo"
        title={lastAction ?? 'Nothing to undo'}
        disabled={lastAction === undefined}
        onClick={onUndo}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5 4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3" />
        </svg>
      </button>
      <button
        type="button"
        className="icon"
        aria-label="Menu"
        aria-expanded={drawerOpen}
        onClick={onToggleDrawer}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {canSpend && (
        <div className="spends">
          <span>Spend</span>
          {QUICK_SPENDS.map((points) => (
            <ActionButton
              key={points}
              {...actionProps}
              action={{ type: 'spend', points }}
              label={`Spend ${points}`}
            >
              {points}
            </ActionButton>
          ))}
        </div>
      )}

      <div className="casts" role="group" aria-label="Cast">
        {castableSpellLevels(character.sorcererLevel).map((spellLevel) => {
          const used = isHighLevelCastUsed(character, spellLevel)
          const ordinal = ORDINALS[spellLevel]
          const cost = used ? 'used' : CAST_COST[spellLevel]
          return (
            <ActionButton
              key={spellLevel}
              {...actionProps}
              action={{ type: 'cast', spellLevel }}
              label={`Cast ${ordinal} (${cost})`}
              className={used ? 'cast used' : 'cast'}
            >
              <b>{ordinal}</b>
              <small>{cost}</small>
            </ActionButton>
          )
        })}
      </div>
    </header>
  )
}

interface PoolGaugeProps {
  name: string
  current: number
  maximum: number
  over?: number
}

function PoolGauge({ name, current, maximum, over = 0 }: PoolGaugeProps) {
  const filled = maximum === 0 ? 0 : Math.min(1, current / maximum)
  return (
    <div
      role="group"
      aria-label={name}
      className={over > 0 ? 'pool over' : 'pool'}
    >
      <span className="pool-name">
        {name}
        {over > 0 && <strong> +{over} over</strong>}
      </span>
      <output>
        <b>{current}</b> / {maximum}
      </output>
      <span className="gauge" aria-hidden="true">
        <span style={{ width: `${filled * 100}%` }} />
      </span>
    </div>
  )
}
