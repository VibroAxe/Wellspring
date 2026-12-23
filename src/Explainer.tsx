import { ORDINALS } from './ordinals'
import {
  BY_SORCERER_LEVEL,
  CAST_COST,
  FUND_LEVELS,
  FUND_SORCERER_LEVEL,
  HIGH_LEVELS,
  SPELL_LEVELS,
} from './rules/tables'

// The wording comes from docs/feat-sorcerous-wellspring.md. The numbers come
// from the rules tables, so the page cannot disagree with the tracker.
const HIGH_LEVEL_ROWS = HIGH_LEVELS.map((spellLevel) => ({
  spellLevel,
  cost: CAST_COST[spellLevel],
  availableFrom: Object.keys(BY_SORCERER_LEVEL).find(
    (level) =>
      BY_SORCERER_LEVEL[Number(level)]?.highestSpellLevel === spellLevel,
  ),
}))

export function Explainer() {
  return (
    <main className="page">
      <h1>Sorcerous Wellspring</h1>
      <p>The rest of the explainer for this homebrew feat will appear here.</p>

      <h2>High-level casts: with or without the feat</h2>
      <p>
        Spells of 6th level and above are limited by more than points. You can
        cast one spell of each of these levels per long rest, however many
        points you have left.
      </p>
      <table>
        <caption>High-level casts</caption>
        <thead>
          <tr>
            <th scope="col">Spell level</th>
            <th scope="col">Point cost</th>
            <th scope="col">Available from sorcerer level</th>
          </tr>
        </thead>
        <tbody>
          {HIGH_LEVEL_ROWS.map(({ spellLevel, cost, availableFrom }) => (
            <tr key={spellLevel}>
              <th scope="row">{ORDINALS[spellLevel]}</th>
              <td>{cost}</td>
              <td>{availableFrom}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Each level is counted separately, so casting a 6th-level spell leaves
        your 7th-level cast untouched. A short rest does not bring a used cast
        back; a long rest brings them all back. The larger pools at sorcerer
        levels 18 to 20 do not add a second cast at any of these levels: the
        extra points go on other spells.
      </p>

      <h2>Without the feat: the standard exchange</h2>
      <p>
        A spell point sorcerer without this feat keeps two pools and trades
        between them at the Font of Magic rates.
      </p>
      <p>
        Turning sorcery points into spell points is an even trade, but only in
        the amounts that pay for one spell of 1st to 5th level. It can take your
        spell points above their maximum; the extra is lost on a long rest.
      </p>
      <table>
        <caption>Sorcery points into spell points</caption>
        <thead>
          <tr>
            <th scope="col">Pays for a spell of</th>
            <th scope="col">Sorcery points spent</th>
            <th scope="col">Spell points gained</th>
            <th scope="col">Sorcerer level needed</th>
          </tr>
        </thead>
        <tbody>
          {FUND_LEVELS.map((spellLevel) => (
            <tr key={spellLevel}>
              <th scope="row">{ORDINALS[spellLevel]}</th>
              <td>{CAST_COST[spellLevel]}</td>
              <td>{CAST_COST[spellLevel]}</td>
              <td>{FUND_SORCERER_LEVEL[spellLevel]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Turning spell points into sorcery points costs more than it returns: you
        pay what a spell of that level would cost and gain sorcery points equal
        to its level. Your sorcery points cannot go above their maximum, so any
        beyond it are lost.
      </p>
      <table>
        <caption>Spell points into sorcery points</caption>
        <thead>
          <tr>
            <th scope="col">Level given up</th>
            <th scope="col">Spell points spent</th>
            <th scope="col">Sorcery points gained</th>
          </tr>
        </thead>
        <tbody>
          {SPELL_LEVELS.map((spellLevel) => (
            <tr key={spellLevel}>
              <th scope="row">{ORDINALS[spellLevel]}</th>
              <td>{CAST_COST[spellLevel]}</td>
              <td>{spellLevel}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Giving up 6th level or above also uses that level’s one cast per long
        rest.
      </p>
      <p>
        From sorcerer level 5, once per long rest, a short rest returns sorcery
        points equal to half your sorcerer level (rounded down), up to their
        maximum. It never returns spell points.
      </p>

      <a href="#/">Open the tracker</a>
    </main>
  )
}
