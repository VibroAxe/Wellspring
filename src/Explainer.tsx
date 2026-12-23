import { ORDINALS } from './ordinals'
import { BY_SORCERER_LEVEL, CAST_COST, HIGH_LEVELS } from './rules/tables'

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
    <main>
      <h1>Sorcerous Wellspring</h1>
      <p>The rest of the explainer for this homebrew feat will appear here.</p>

      <h2>High-level casts: with or without the feat</h2>
      <p>
        Spells of 6th level and above are limited by more than points. You can
        cast one spell of each of these levels per long rest, however many
        points you have left.
      </p>
      <table>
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

      <a href="#/">Open the tracker</a>
    </main>
  )
}
