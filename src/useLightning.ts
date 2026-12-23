import { useEffect, useState } from 'react'
import { type Bolt, strikes } from './lightning'
import { type Action, type Character, innateSorceryCost } from './rules/rules'

/** One bolt, or several in quick succession. */
export interface Storm {
  id: number
  level: number
  bolts: Bolt[]
}

const LOAD_DELAY_MS = 600
const LOAD_LEVEL = 6
// Longer than the animation in styles.css, so that finished bolts are removed.
const STORM_MS = 2200
const LEAST_ROOM_PX = 40

// Once per page load, not each time a view with lightning appears.
let struckOnLoad = false

/** The spell level an action strikes like, or null if it does not strike. */
function levelOf(action: Action, character: Character): number | null {
  switch (action.type) {
    case 'cast':
    case 'fund':
      return action.spellLevel
    case 'spend':
      return action.points
    case 'use-innate-sorcery':
      return innateSorceryCost(character) || null
    default:
      return null
  }
}

/** Lightning when the page loads, then for each cast and each use of sorcery
    points. */
export function useLightning() {
  const [storm, setStorm] = useState<Storm | null>(null)

  function strikeLike(level: number) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const strip = document.querySelector('.strip')
    const top = strip ? strip.getBoundingClientRect().bottom - 6 : 0
    const ground = window.innerHeight
    if (ground - top < LEAST_ROOM_PX) return
    const width = document.documentElement.clientWidth
    const bolts = strikes({ width, top, ground }, level)
    setStorm((last) => ({ id: (last?.id ?? 0) + 1, level, bolts }))
  }

  useEffect(() => {
    if (struckOnLoad) return
    const timer = window.setTimeout(() => {
      struckOnLoad = true
      strikeLike(LOAD_LEVEL)
    }, LOAD_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!storm) return
    const timer = window.setTimeout(() => setStorm(null), STORM_MS)
    return () => window.clearTimeout(timer)
  }, [storm])

  function strikeFor(action: Action, before: Character) {
    const level = levelOf(action, before)
    if (level !== null) strikeLike(level)
  }

  return { storm, strikeFor }
}
