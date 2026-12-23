import type { CSSProperties } from 'react'
import type { HitEffect } from './useHitEffects'

/** Over everything, but never in the way of a tap. */
export function HitEffects({ effect }: { effect: HitEffect | null }) {
  if (!effect) return null
  const power = { '--power': effect.power } as CSSProperties
  // A new key starts the animation again.
  if (effect.kind === 'hurt') {
    return (
      <div key={effect.id} className="hurt" style={power} aria-hidden="true" />
    )
  }
  return (
    <div
      key={effect.id}
      className="burst"
      style={{ ...power, left: effect.x, top: effect.y }}
      aria-hidden="true"
    >
      <span className="halo" />
      {effect.rays.map(({ angle, reach, delay }, index) => (
        <span
          key={index}
          className="ray"
          style={
            {
              '--angle': `${angle}deg`,
              '--reach': `${reach}px`,
              animationDelay: `${delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
