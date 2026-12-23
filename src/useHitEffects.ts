import { useEffect, useState } from 'react'
import type { Action, Character } from './rules/rules'

interface Ray {
  angle: number
  reach: number
  delay: number
}

export type HitEffect = { id: number; power: number } & (
  { kind: 'hurt' } | { kind: 'heal'; x: number; y: number; rays: Ray[] }
)

// Longer than the animations in styles.css, so that finished ones are removed.
const EFFECT_MS = 1500
// So that a scratch still shows.
const LEAST_POWER = 0.35

/** A burst out of the hit points in the strip. */
function burst(power: number) {
  const box = document.querySelector('.hit-points')?.getBoundingClientRect()
  const count = Math.round(24 + 32 * power)
  return {
    x: box ? box.left + box.width / 2 : window.innerWidth / 2,
    y: box ? box.top + box.height / 2 : 0,
    rays: Array.from({ length: count }, (_, index) => ({
      angle: ((index + Math.random()) * 360) / count,
      reach: (140 + 300 * power) * (0.35 + 0.65 * Math.random()),
      delay: Math.random() * 120,
    })),
  }
}

/** A red flash for damage and a golden burst for healing, stronger for more. */
export function useHitEffects() {
  const [effect, setEffect] = useState<HitEffect | null>(null)

  useEffect(() => {
    if (!effect) return
    const timer = window.setTimeout(() => setEffect(null), EFFECT_MS)
    return () => window.clearTimeout(timer)
  }, [effect])

  function showEffect(action: Action, { hitPoints }: Character) {
    if (action.type !== 'damage' && action.type !== 'heal') return
    if (!hitPoints) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const share = (2 * action.points) / hitPoints.maximum
    const power = Math.min(1, Math.max(LEAST_POWER, share))
    const look =
      action.type === 'damage'
        ? { kind: 'hurt' as const }
        : { kind: 'heal' as const, ...burst(power) }
    setEffect((last) => ({ id: (last?.id ?? 0) + 1, power, ...look }))
  }

  return { effect, showEffect }
}
