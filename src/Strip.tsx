import { type CSSProperties, type ReactNode, useState } from 'react'
import { ActionButton, type ActionProps } from './ActionButton'
import { HitPointPad } from './HitPointPad'
import { ORDINALS } from './ordinals'
import {
  type Action,
  castableSpellLevels,
  type HitPoints,
  luckMaximum,
  innateSorceryCost,
  isHighLevelCastUsed,
  overMaximum,
  sorceryPointMaximum,
  spellPointMaximum,
  wellspringMaximum,
} from './rules/rules'
import { CAST_COST, INNATE_SORCERY_USES } from './rules/tables'

const QUICK_SPENDS = [1, 2, 3]

const DOTS_IN_A_ROW = 3
const MOST_DOTS = 2 * DOTS_IN_A_ROW

interface StripProps extends ActionProps {
  /** The log's label for the last action, if there is one to undo. */
  lastAction: string | undefined
  /** The concentration DC of the last hit, if there is one to show. */
  concentration: number | null
  onUndo: () => void
  drawerOpen: boolean
  onToggleDrawer: () => void
}

/** The always-visible bar: what is needed every turn, and nothing else. */
export function Strip(props: StripProps) {
  const { character, onAction, lastAction, concentration, onUndo } = props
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
        {character.hitPoints && (
          <HitPointGauge
            {...actionProps}
            hitPoints={character.hitPoints}
            concentration={concentration}
          />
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

      <div className="resources">
        {canSpend && (
          <QuickAmounts
            {...actionProps}
            name="Spend"
            amounts={QUICK_SPENDS}
            actionFor={(points) => ({ type: 'spend', points })}
          />
        )}
        <InnateSorcery {...actionProps} />
        {character.tidesOfChaos && <TidesOfChaos {...actionProps} />}
        {character.luck && (
          <LuckPoints
            {...actionProps}
            left={character.luck.left}
            maximum={luckMaximum(character)}
          />
        )}
      </div>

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

interface QuickAmountsProps extends ActionProps {
  name: string
  amounts: readonly number[]
  actionFor: (amount: number) => Action
}

/** A resource's one-tap amounts, such as "Spend 1 2 3". */
function QuickAmounts(props: QuickAmountsProps) {
  const { name, amounts, actionFor, ...actionProps } = props
  return (
    <div className="amounts">
      <span>{name}</span>
      {amounts.map((amount) => (
        <ActionButton
          key={amount}
          {...actionProps}
          action={actionFor(amount)}
          label={`${name} ${amount}`}
        >
          {amount}
        </ActionButton>
      ))}
    </div>
  )
}

/** A dot for each use, filled while it is left. Past three, two tighter rows. */
function Uses({ left, maximum }: { left: number; maximum: number }) {
  const twoRows = maximum > DOTS_IN_A_ROW
  const columns = { '--columns': Math.ceil(maximum / 2) } as CSSProperties
  return (
    <span
      className={twoRows ? 'uses two-rows' : 'uses'}
      style={twoRows ? columns : undefined}
    >
      {Array.from({ length: maximum }, (_, use) => (
        <i key={use} className={use < left ? 'left' : undefined} />
      ))}
    </span>
  )
}

/** The count and the button in one: a dot for each use, then what it costs. */
function InnateSorcery(actionProps: ActionProps) {
  const { innateSorceryUses: left } = actionProps.character
  const cost = innateSorceryCost(actionProps.character)
  const status =
    cost === null
      ? 'used'
      : cost > 0
        ? `${cost} points`
        : `${left} of ${INNATE_SORCERY_USES} left`
  return (
    <ActionButton
      {...actionProps}
      action={{ type: 'use-innate-sorcery' }}
      label={`Use Innate Sorcery (${status})`}
      className={cost === null ? 'innate used' : 'innate'}
    >
      <b>Innate</b>
      {cost === 0 ? (
        <Uses left={left} maximum={INNATE_SORCERY_USES} />
      ) : (
        <small>{status}</small>
      )}
    </ActionButton>
  )
}

function TidesOfChaos(actionProps: ActionProps) {
  const ready = actionProps.character.tidesOfChaos === 'ready'
  return (
    <ActionButton
      {...actionProps}
      action={{ type: 'use-tides-of-chaos' }}
      label={`Use Tides of Chaos (${ready ? 'ready' : 'used'})`}
      className={ready ? 'innate tides' : 'innate tides used'}
    >
      <b>Tides</b>
      <Uses left={ready ? 1 : 0} maximum={1} />
    </ActionButton>
  )
}

function LuckPoints(props: ActionProps & { left: number; maximum: number }) {
  const { left, maximum, ...actionProps } = props
  return (
    <ActionButton
      {...actionProps}
      action={{ type: 'use-luck' }}
      label={`Use a luck point (${left} of ${maximum} left)`}
      className={left > 0 ? 'innate luck' : 'innate luck used'}
    >
      <b>Luck</b>
      {maximum <= MOST_DOTS ? (
        <Uses left={left} maximum={maximum} />
      ) : (
        <small>
          {left}/{maximum}
        </small>
      )}
    </ActionButton>
  )
}

interface HitPointGaugeProps extends ActionProps {
  hitPoints: HitPoints
  concentration: number | null
}

/** Tap it to change it: hits vary too much for one-tap amounts. Temporary hit
    points have a number and a bar of their own while there are any. */
function HitPointGauge({ concentration, ...props }: HitPointGaugeProps) {
  const { maximum, current, temporary, temporaryMaximum } = props.hitPoints
  const [padOpen, setPadOpen] = useState(false)
  const spoken = [
    `Hit points ${current} of ${maximum}`,
    temporary > 0 && `${temporary} temporary`,
    concentration && `last hit concentration DC ${concentration}`,
  ]
  // The DC shares the name's line, so that the strip never grows.
  const name = concentration ? (
    <>
      HP · <b>DC {concentration}</b>
    </>
  ) : (
    'Hit points'
  )
  return (
    <>
      <button
        type="button"
        className="pool hit-points"
        aria-label={spoken.filter(Boolean).join(', ')}
        onClick={() => setPadOpen(true)}
      >
        <HitPointCount name={name} current={current} maximum={maximum} />
        {temporary > 0 && (
          <HitPointCount
            name="Temp"
            current={temporary}
            maximum={temporaryMaximum}
          />
        )}
      </button>
      {padOpen && <HitPointPad {...props} onClose={() => setPadOpen(false)} />}
    </>
  )
}

interface HitPointCountProps {
  name: ReactNode
  current: number
  maximum: number
}

function HitPointCount({ name, current, maximum }: HitPointCountProps) {
  return (
    <span className="count">
      <span className="pool-name">{name}</span>
      <span className="pool-value">
        <b>{current}</b>
        <span className="of">/{maximum}</span>
      </span>
      <span className="gauge">
        <span style={{ width: `${(current / maximum) * 100}%` }} />
      </span>
    </span>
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
