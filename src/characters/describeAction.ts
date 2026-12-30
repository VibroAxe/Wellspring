import { MODES } from '../modes'
import { ORDINALS } from '../ordinals'
import { points, signed } from '../points'
import {
  type Action,
  type Character,
  type Pool,
  luckMaximum,
} from '../rules/rules'

const POOLS: Record<Pool, string> = {
  spellPoints: 'spell points',
  sorceryPoints: 'sorcery points',
  wellspring: 'the Wellspring',
}

/** The log's wording for an action, such as "Cast 2nd: −3". */
export function describeAction(
  action: Action,
  before: Character,
  after: Character,
): string {
  const withChange = (label: string) => {
    const change = [poolChange(before, after), hitPointChange(before, after)]
      .filter(Boolean)
      .join(', ')
    return change ? `${label}: ${change}` : label
  }
  switch (action.type) {
    case 'cast':
      return `Cast ${ORDINALS[action.spellLevel]}: ${totalChange(before, after)}`
    case 'spend':
      return `Spend: ${totalChange(before, after)}`
    case 'adjust':
      return `Adjust ${POOLS[action.pool]}: ${totalChange(before, after)}`
    case 'fund':
      return withChange(`Fund ${ORDINALS[action.spellLevel]}`)
    case 'burn':
      return withChange(`Burn ${ORDINALS[action.spellLevel]}`)
    case 'restore-high-level-cast':
      return `Restore ${ORDINALS[action.spellLevel]}`
    case 'use-innate-sorcery':
      return withChange('Use Innate Sorcery')
    case 'restore-innate-sorcery':
      return 'Restore Innate Sorcery'
    case 'use-tides-of-chaos':
      return 'Use Tides of Chaos'
    case 'set-tides-of-chaos':
      return `${action.tracked ? 'Track' : 'Stop tracking'} Tides of Chaos`
    case 'use-luck':
      return `Luck: ${after.luck?.left} left`
    case 'set-luck':
      return `Luck points: ${luckMaximum(after) || 'none'}`
    case 'short-rest':
      return withChange('Short rest')
    case 'long-rest':
      return withChange('Long rest')
    case 'set-level':
      return withChange(
        `Level ${before.sorcererLevel} to ${after.sorcererLevel}`,
      )
    case 'set-mode':
      return `Switch to ${MODES[action.mode]}`
    case 'damage':
      return withChange('Damage')
    case 'heal':
      return withChange('Heal')
    case 'set-temporary-hit-points':
      return `Temporary hit points: ${action.points}`
    case 'set-hit-point-maximum':
      return `Hit point maximum: ${action.maximum ?? 'none'}`
    case 'set-maximum-bonus': {
      if (after.mode === 'wellspring') {
        const [from, to] = [before, after].map(({ maximumBonus }) =>
          signed(maximumBonus.spellPoints + maximumBonus.sorceryPoints, ''),
        )
        return withChange(`Wellspring maximum bonus ${from} to ${to}`)
      }
      const pool = action.pool === 'spellPoints' ? 'Spell' : 'Sorcery'
      const from = signed(before.maximumBonus[action.pool], '')
      return withChange(
        `${pool} point maximum bonus ${from} to ${signed(action.bonus, '')}`,
      )
    }
  }
}

const total = (character: Character) =>
  character.mode === 'wellspring'
    ? character.wellspring
    : character.spellPoints + character.sorceryPoints

const totalChange = (before: Character, after: Character) =>
  signed(total(after) - total(before))

function hitPointChange(before: Character, after: Character): string {
  if (!before.hitPoints || !after.hitPoints) return ''
  const current = after.hitPoints.current - before.hitPoints.current
  const temporary = after.hitPoints.temporary - before.hitPoints.temporary
  return [
    current &&
      `${signed(current)} hit ${Math.abs(current) === 1 ? 'point' : 'points'}`,
    temporary && `${signed(temporary)} temporary`,
  ]
    .filter(Boolean)
    .join(', ')
}

/** Names each pool that changed; there is only one to name in Wellspring mode. */
function poolChange(before: Character, after: Character): string {
  if (before.mode === 'standard' && after.mode === 'standard') {
    const spell = after.spellPoints - before.spellPoints
    const sorcery = after.sorceryPoints - before.sorceryPoints
    return [
      spell && points(signed(spell), 'spell'),
      sorcery && points(signed(sorcery), 'sorcery'),
    ]
      .filter(Boolean)
      .join(', ')
  }
  const change = total(after) - total(before)
  return change ? signed(change) : ''
}
