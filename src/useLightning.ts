import { useEffect, useState } from 'react'
import { type Bolt, strike } from './lightning'
import type { Action } from './rules/rules'

export interface Strike extends Bolt {
  id: number
  power: number
}

const LOAD_DELAY_MS = 600
// Longer than the animation in styles.css, so that a finished bolt is removed.
const STRIKE_MS = 1500
const LEAST_ROOM_PX = 40

// Once per page load, not each time a view with lightning appears.
let struckOnLoad = false

/** How hard an action strikes, from 0 to 1, or null if it does not. */
function powerOf(action: Action): number | null {
  switch (action.type) {
    case 'cast':
    case 'fund':
      return action.spellLevel / 9
    case 'spend':
      return action.points / 9
    default:
      return null
  }
}

/** One bolt when the page loads, then one for each cast and each use of sorcery
    points. */
export function useLightning() {
  const [bolt, setBolt] = useState<Strike | null>(null)

  function strikeWith(power: number) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const strip = document.querySelector('.strip')
    const top = strip ? strip.getBoundingClientRect().bottom - 6 : 0
    const ground = window.innerHeight
    if (ground - top < LEAST_ROOM_PX) return
    setBolt((last) => ({
      id: (last?.id ?? 0) + 1,
      power,
      ...strike(document.documentElement.clientWidth, top, ground, power),
    }))
  }

  useEffect(() => {
    if (struckOnLoad) return
    const timer = window.setTimeout(() => {
      struckOnLoad = true
      strikeWith(1)
    }, LOAD_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!bolt) return
    const timer = window.setTimeout(() => setBolt(null), STRIKE_MS)
    return () => window.clearTimeout(timer)
  }, [bolt])

  function strikeFor(action: Action) {
    const power = powerOf(action)
    if (power !== null) strikeWith(power)
  }

  return { bolt, strikeFor }
}
