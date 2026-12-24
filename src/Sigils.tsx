import type { CSSProperties } from 'react'
import type { Storm } from './useLightning'

interface Sigil {
  /** The star joins every `step`th of this many points. */
  points: number
  step: number
  glyphs: number
}

/** In the order they flare. */
const SIGILS: Sigil[] = [
  { points: 7, step: 3, glyphs: 21 },
  { points: 8, step: 3, glyphs: 16 },
  { points: 9, step: 4, glyphs: 18 },
  { points: 5, step: 2, glyphs: 15 },
]

/** How many light up: from level 5 they build, one after another. */
function lit(level: number) {
  if (level >= 9) return 4
  if (level >= 7) return 3
  return level >= 5 ? 2 : 1
}

/** Made-up strokes on a grid 4 wide and 6 high, from no real alphabet. */
const GLYPHS = [
  'M0 6V0L4 3',
  'M0 0 4 6M4 0V3',
  'M2 0V6M0 2H4',
  'M0 6 2 0 4 6M2 3V6',
  'M0 0H4L0 6H4',
  'M4 0 0 3 4 6',
  'M0 0V6M4 0V6M0 4 4 2',
  'M2 6V2M0 0 2 2 4 0',
  'M0 3 2 0 4 3 2 6Z',
]

/** A point on a circle about the middle, clockwise from the top. */
function at(turn: number, radius: number) {
  const angle = turn * 2 * Math.PI
  const x = radius * Math.sin(angle)
  const y = -radius * Math.cos(angle)
  return `${x.toFixed(1)} ${y.toFixed(1)}`
}

const turns = (count: number) =>
  Array.from({ length: count }, (_, index) => index / count)

function star({ points, step }: Sigil, radius: number) {
  const corners = Array.from({ length: points }, (_, index) =>
    at((index * step) / points, radius),
  )
  return `M${corners.join('L')}Z`
}

/** The parchment's backdrop: sigils in faint ink, which flare in place of
    lightning. */
export function Sigils(props: { storm: Storm | null; over: boolean }) {
  const { storm, over } = props
  return (
    <div className={over ? 'sigils over' : 'sigils'} aria-hidden="true">
      {!over &&
        SIGILS.map((sigil, index) => (
          <Drawing key={index} sigil={sigil} place={index} />
        ))}
      {/* A new key starts the animations again. */}
      {storm && (
        <div
          key={storm.id}
          className="flares"
          style={
            {
              '--power': storm.level / 9,
              '--last': lit(storm.level) - 1,
            } as CSSProperties
          }
        >
          {SIGILS.slice(0, lit(storm.level)).map((sigil, index) => (
            <Drawing key={index} sigil={sigil} place={index} />
          ))}
        </div>
      )}
    </div>
  )
}

function Drawing({ sigil, place }: { sigil: Sigil; place: number }) {
  const { points, glyphs } = sigil
  return (
    <svg
      className={`sigil place-${place}`}
      viewBox="-100 -100 200 200"
      style={{ '--order': place } as CSSProperties}
    >
      {[97, 93, 76, 30].map((radius) => (
        <circle key={radius} r={radius} pathLength={1} />
      ))}
      <path pathLength={1} d={star(sigil, 76)} />
      <path pathLength={1} d={star({ ...sigil, step: 2 }, 30)} />
      <g className="details">
        {turns(points).map((turn) => (
          <path key={turn} d={`M${at(turn, 30)}L${at(turn, 24)}`} />
        ))}
        <circle r={8} />
        <circle r={2} />
        {turns(glyphs).map((turn, index) => (
          <path
            key={turn}
            d={GLYPHS[(index * 4 + place) % GLYPHS.length]}
            transform={`rotate(${turn * 360}) translate(-2.6 -88.4) scale(1.3)`}
          />
        ))}
      </g>
    </svg>
  )
}
