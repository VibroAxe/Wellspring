import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { type Bolt, type Point, strike } from './lightning'

const FIRST_STRIKE_MS = 1500
const QUIETEST_MS = 5000
const LONGEST_MS = 12000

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

/** The backdrop: lightning from above, and a glow and sparks rising to meet it. */
export function Upwelling() {
  return (
    <div className="upwelling" aria-hidden="true">
      <div className="glow" />
      <Lightning />
      {SPARKS.map(([left, size, duration, headStart, drift], index) => (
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

/** A new bolt every so often, from the bottom of the strip to the ground. */
function Lightning() {
  const [bolt, setBolt] = useState<(Bolt & { id: number }) | null>(null)
  const sky = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let timer = 0
    const wait = (ms: number) => {
      timer = window.setTimeout(() => {
        if (!still.matches && !document.hidden && sky.current) {
          const { width, height } = sky.current.getBoundingClientRect()
          const strip = document.querySelector('.strip')
          const top = strip ? strip.getBoundingClientRect().bottom - 6 : 0
          setBolt({ id: performance.now(), ...strike(width, top, height) })
        }
        wait(QUIETEST_MS + Math.random() * (LONGEST_MS - QUIETEST_MS))
      }, ms)
    }
    wait(FIRST_STRIKE_MS)
    return () => window.clearTimeout(timer)
  }, [])

  const ground = bolt?.trunk.at(-1)
  return (
    <svg ref={sky} className="sky">
      {/* A new key starts the animations again. */}
      {bolt && ground && (
        <g key={bolt.id} className="bolt">
          <ellipse
            className="impact"
            cx={ground.x}
            cy={ground.y}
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
      )}
    </svg>
  )
}

const line = (points: Point[]) =>
  `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
