import type { ReactNode } from 'react'
import { ORDINALS } from './ordinals'
import {
  newCharacter,
  shortRestRecovery,
  sorceryPointMaximum,
  spellPointMaximum,
  wellspringMaximum,
} from './rules/rules'
import {
  BY_SORCERER_LEVEL,
  CAST_COST,
  FUND_LEVELS,
  FUND_SORCERER_LEVEL,
  HIGH_LEVELS,
  SHORT_REST_SORCERER_LEVEL,
  SPELL_LEVELS,
  type SpellLevel,
} from './rules/tables'

// The wording comes from docs/feat-sorcerous-wellspring.md. The numbers come
// from the rules module, so the page cannot disagree with the tracker.

const COMPARED_LEVELS = [3, 5, 10, 20]

const firstCastableAt = (spellLevel: SpellLevel) =>
  Object.keys(BY_SORCERER_LEVEL).find(
    (level) =>
      BY_SORCERER_LEVEL[Number(level)]?.highestSpellLevel === spellLevel,
  )

export function Explainer() {
  return (
    <main className="page explainer">
      <article className="feat">
        <h1>Sorcerous Wellspring</h1>
        <p>
          <em>
            Homebrew feat. Prerequisite: Sorcerer, at a table using the Spell
            Points variant. Requires your DM’s approval.
          </em>
        </p>
        <p>
          Your magic does not come in two kinds. The power you shape into spells
          and the power you bend them with rise from the same source.
        </p>
        <Rule name="One Wellspring">
          Your spell points and your sorcery points merge into a single pool,
          your Wellspring. Its maximum is your spell points for your sorcerer
          level plus your sorcery points for your sorcerer level.
        </Rule>
        <Rule name="Casting">
          You cast a spell by spending Wellspring points equal to the spell’s
          cost. As usual for spell points, you can cast one spell of each of
          6th, 7th, 8th and 9th level per long rest.
        </Rule>
        <Rule name="Sorcery">
          Whenever a feature asks you to spend sorcery points, such as
          Metamagic, you spend Wellspring points instead, one for one.
        </Rule>
        <Rule name="No exchange">
          You never convert between the two, so Font of Magic’s conversion
          options do nothing for you. Every point can become a spell or a twist
          on a spell.
        </Rule>
        <Rule name="Rests">
          A long rest refills your Wellspring. From sorcerer level{' '}
          {SHORT_REST_SORCERER_LEVEL}, once per long rest, a short rest returns
          points equal to half your sorcerer level (rounded down), up to your
          maximum. At level 10 that is {shortRestRecovery(10)} points.
        </Rule>
      </article>

      <section>
        <h2>For the DM: what it changes</h2>
        <Table
          caption="Points by sorcerer level"
          headings={[
            'Sorcerer level',
            'Spell points',
            'Sorcery points',
            'Wellspring',
          ]}
          rows={COMPARED_LEVELS.map((level) => {
            const character = newCharacter(level)
            return [
              level,
              spellPointMaximum(character),
              sorceryPointMaximum(character),
              wellspringMaximum(character),
            ]
          })}
        />
        <p>
          The total number of points is the same as without the feat. It is more
          generous than the standard rules in two ways:
        </p>
        <ul>
          <li>
            Nothing is lost when power moves from spells to sorcery. Compare the
            exchange rates below.
          </li>
          <li>
            Sorcery points no longer have a limit of their own, so a character
            could spend far more on Metamagic in a day, at the price of casting
            fewer spells.
          </li>
        </ul>
      </section>

      <section>
        <h2>High-level casts: with or without the feat</h2>
        <p>
          Spells of 6th level and above are limited by more than points. You can
          cast one spell of each of these levels per long rest, however many
          points you have left.
        </p>
        <Table
          caption="High-level casts"
          headings={[
            'Spell level',
            'Point cost',
            'Available from sorcerer level',
          ]}
          rows={HIGH_LEVELS.map((level) => [
            ORDINALS[level],
            CAST_COST[level],
            firstCastableAt(level),
          ])}
        />
        <p>
          Each level is counted separately, so casting a 6th-level spell leaves
          your 7th-level cast untouched. A short rest does not bring a used cast
          back; a long rest brings them all back. The larger pools at sorcerer
          levels 18 to 20 do not add a second cast at any of these levels: the
          extra points go on other spells.
        </p>
      </section>

      <section className="new-sheet">
        <h2>Without the feat: the standard exchange</h2>
        <p>
          A spell point sorcerer without this feat keeps two pools and trades
          between them at the Font of Magic rates.
        </p>
        <div className="exchange">
          <div>
            <p>
              Turning sorcery points into spell points is an even trade, but
              only in the amounts that pay for one spell of 1st to 5th level. It
              can take your spell points above their maximum; the extra is lost
              on a long rest.
            </p>
            <Table
              caption="Sorcery points into spell points"
              headings={[
                'Pays for a spell of',
                'Sorcery points spent',
                'Spell points gained',
                'Sorcerer level needed',
              ]}
              rows={FUND_LEVELS.map((level) => [
                ORDINALS[level],
                CAST_COST[level],
                CAST_COST[level],
                FUND_SORCERER_LEVEL[level],
              ])}
            />
          </div>
          <div>
            <p>
              Turning spell points into sorcery points costs more than it
              returns: you pay what a spell of that level would cost and gain
              sorcery points equal to its level. Your sorcery points cannot go
              above their maximum, so any beyond it are lost.
            </p>
            <Table
              caption="Spell points into sorcery points"
              headings={[
                'Level given up',
                'Spell points spent',
                'Sorcery points gained',
              ]}
              rows={SPELL_LEVELS.map((level) => [
                ORDINALS[level],
                CAST_COST[level],
                level,
              ])}
            />
          </div>
        </div>
        <p>
          Giving up 6th level or above also uses that level’s one cast per long
          rest.
        </p>
        <p>
          From sorcerer level {SHORT_REST_SORCERER_LEVEL}, once per long rest, a
          short rest returns sorcery points equal to half your sorcerer level
          (rounded down), up to their maximum. It never returns spell points.
        </p>
      </section>

      <footer>
        <p className="screen-only">
          <a href="#/">Open the Wellspring tracker</a>, which handles both ways
          of playing.
        </p>
        <p>
          <small>
            Unofficial fan content. Not affiliated with or endorsed by Wizards
            of the Coast.
          </small>
        </p>
      </footer>
    </main>
  )
}

function Rule({ name, children }: { name: string; children: ReactNode }) {
  return (
    <p>
      <strong>{name}.</strong> {children}
    </p>
  )
}

interface TableProps {
  caption: string
  headings: string[]
  rows: ReactNode[][]
}

/** The first cell of each row is its heading. */
function Table({ caption, headings, rows }: TableProps) {
  return (
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {headings.map((heading) => (
            <th key={heading} scope="col">
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([heading, ...cells], row) => (
          <tr key={row}>
            <th scope="row">{heading}</th>
            {cells.map((cell, column) => (
              <td key={column}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
