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

/** One day at sorcerer level 5, with its sums done by the rules. */
function WorkedExample() {
  const level = 5
  const maximum = wellspringMaximum(newCharacter(level))
  const afterCast = maximum - CAST_COST[3]
  const afterMetamagic = afterCast - 2
  const recovery = shortRestRecovery(level)
  return (
    <p>
      <strong>In play.</strong> A level {level} sorcerer starts the day with{' '}
      {maximum} points. Casting a 3rd-level spell costs {CAST_COST[3]} and
      leaves {afterCast}. Adding a Metamagic option that costs 2 sorcery points
      takes 2 from the same pool and leaves {afterMetamagic}. A short rest
      returns {recovery}, back up to {afterMetamagic + recovery}. There is
      nothing to convert at any point.
    </p>
  )
}

export function Explainer() {
  return (
    <main className="page explainer">
      <article className="feat">
        <h1>Sorcerous Wellspring</h1>
        <p>
          <em>
            Homebrew feat. Prerequisite: Sorcerer. Requires your DM’s approval.
          </em>
        </p>
        <p className="feat-opening">
          Your magic does not come in two kinds. The power you shape into spells
          and the power you bend them with rise from the same source.
        </p>
        <div className="feat-rules">
          <Rule name="One Wellspring">
            You have a single pool of points, your Wellspring, in place of
            sorcerer spell slots and sorcery points. Your sorcerer level sets
            its maximum, as shown below.
          </Rule>
          <Rule name="Casting">
            You cast a sorcerer spell by spending Wellspring points equal to its
            cost, up to the highest spell level for your sorcerer level. You can
            cast one spell of each of 6th, 7th, 8th and 9th level per long rest.
          </Rule>
          <Rule name="Metamagic and sorcery">
            Whenever a feature asks you to spend sorcery points, you spend the
            same number of Wellspring points instead.
          </Rule>
          <Rule name="Font of Magic">
            This feat replaces your Font of Magic feature completely.
          </Rule>
          <Rule name="Rests">
            A long rest refills your Wellspring. From sorcerer level{' '}
            {SHORT_REST_SORCERER_LEVEL}, once per long rest, a short rest
            returns points equal to half your sorcerer level (rounded down), up
            to your maximum.
          </Rule>
        </div>
        <div className="feat-tables">
          <Table
            caption="Wellspring by sorcerer level"
            headings={['Sorcerer level', 'Wellspring', 'Highest spell level']}
            rows={Object.entries(BY_SORCERER_LEVEL).map(
              ([level, { highestSpellLevel }]) => [
                level,
                wellspringMaximum(newCharacter(Number(level))),
                ORDINALS[highestSpellLevel],
              ],
            )}
          />
          <Table
            caption="Cost to cast"
            headings={['Spell level', 'Points']}
            rows={SPELL_LEVELS.map((level) => [
              ORDINALS[level],
              CAST_COST[level],
            ])}
          />
        </div>
      </article>

      <section>
        <h2>For the DM: playing with the feat</h2>
        <p>
          The feat is based on the Spell Points variant, but the rest of your
          table does not have to use it. It takes the variant’s spell points for
          the sorcerer’s level, adds the sorcery points they would have had, and
          makes one pool of the two.
        </p>
        <Table
          caption="Where the number comes from"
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
        <WorkedExample />
        <p>
          <strong>What stays the same.</strong> Prepared spells, Metamagic
          options and their costs do not change. The total is what a sorcerer
          using spell points would have across both pools.
        </p>
        <p>
          <strong>What to weigh up.</strong> The feat is more generous in these
          ways:
        </p>
        <ul>
          <li>
            Nothing is lost when power moves from spells to sorcery. Compare the
            standard exchange below.
          </li>
          <li>
            Sorcery points no longer have a limit of their own, so a character
            could spend far more on Metamagic in a day, at the price of casting
            fewer spells.
          </li>
          <li>
            Next to spell slots, any points system lets a character cast more of
            their strongest spells and fewer small ones. The once per long rest
            limit holds that back only from 6th level.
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

      <section>
        <h2>Without the feat: the standard exchange</h2>
        <p>
          A sorcerer using the Spell Points variant without this feat keeps two
          pools, spell points and sorcery points, and trades between them at the
          Font of Magic rates.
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
    <div className="feat-rule">
      <h2>{name}</h2>
      <p>{children}</p>
    </div>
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
