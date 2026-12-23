import type { CSSProperties } from 'react'
import type { Bolt, Point } from './lightning'
import type { Storm } from './useLightning'

/** Left edge in %, size in px, seconds to rise, head start, drift in px. */
const SPARKS = [
  [28, 3, 5.6, 0.2, 2],
  [-1, 3, 7.7, 2.0, -12],
  [66, 3, 7.2, 9.1, 35],
  [48, 3, 6.7, 7.4, -22],
  [33, 3, 5.3, 7.8, -29],
  [19, 2, 8.5, 3.1, -20],
  [75, 2, 9.8, 0.3, -2],
  [43, 2, 7.6, 2.7, 6],
  [79, 3, 9.6, 6.6, 14],
  [49, 3, 5.9, 2.2, -35],
  [44, 2, 8.0, 3.9, -36],
  [41, 4, 9.0, 6.4, -29],
  [55, 4, 5.0, 5.0, -3],
  [32, 3, 8.4, 6.1, 27],
  [59, 2, 5.7, 1.4, 7],
  [85, 2, 8.1, 4.3, 1],
]

interface UpwellingProps {
  storm: Storm | null
  /** Over an embedded sheet, with only the lightning, to keep it readable. */
  over?: boolean
}

/** The backdrop: lightning from above, and a glow and sparks rising to meet it. */
export function Upwelling({ storm, over = false }: UpwellingProps) {
  return (
    <div className={over ? 'upwelling over' : 'upwelling'} aria-hidden="true">
      {!over && <div className="glow" />}
      {/* A new key starts the animations again. */}
      {storm && (
        <svg
          key={storm.id}
          className={storm.bolts.length > 1 ? 'sky quick' : 'sky'}
          style={{ '--power': storm.level / 9 } as CSSProperties}
        >
          {storm.bolts.map((bolt, index) => (
            <Lightning key={index} bolt={bolt} order={index} />
          ))}
        </svg>
      )}
      {!over &&
        SPARKS.map(([left, size, duration, headStart, drift], index) => (
          <span
            key={index}
            className="spark"
            style={
              {
                left: `${left}%`,
                width: size,
                height: size,
                animationDuration: `${duration}s`,
                animationDelay: `-${headStart}s`,
                '--drift': `${drift}px`,
              } as CSSProperties
            }
          />
        ))}
    </div>
  )
}

function Lightning({ bolt, order }: { bolt: Bolt; order: number }) {
  const ground = bolt.trunk.at(-1)
  return (
    <g className="bolt" style={{ '--order': order } as CSSProperties}>
      <ellipse
        className="impact"
        cx={ground?.x}
        cy={ground?.y}
        rx="90"
        ry="34"
      />
      <g className="forks">
        {bolt.forks.map(({ points, from }, index) => (
          <path
            key={index}
            pathLength={1}
            d={line(points)}
            style={{ '--from': from } as CSSProperties}
          />
        ))}
      </g>
      <path className="trunk" pathLength={1} d={line(bolt.trunk)} />
    </g>
  )
}

const line = (points: Point[]) =>
  `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
