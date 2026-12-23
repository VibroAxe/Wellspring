export interface Point {
  x: number
  y: number
}

interface Fork {
  points: Point[]
  /** How far along the bolt it splits off, from 0 to 1. */
  from: number
}

export interface Bolt {
  trunk: Point[]
  forks: Fork[]
}

type Random = () => number

const between = (random: Random, low: number, high: number) =>
  low + random() * (high - low)

/** A crooked line from one point to another, split in half `depth` times. */
function crooked(
  from: Point,
  to: Point,
  sway: number,
  depth: number,
  random: Random,
): Point[] {
  if (depth === 0) return [from, to]
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy) || 1
  const along = between(random, 0.35, 0.65)
  const aside = between(random, 0.25, 1) * sway * (random() < 0.5 ? -1 : 1)
  const middle = {
    x: from.x + dx * along - (dy / length) * aside,
    y: from.y + dy * along + (dx / length) * aside,
  }
  const half = sway * 0.52
  return [
    ...crooked(from, middle, half, depth - 1, random),
    ...crooked(middle, to, half, depth - 1, random).slice(1),
  ]
}

/** The length of a line up to one of its points. */
function lengthTo(points: Point[], index: number): number {
  let length = 0
  for (let n = 1; n <= index; n++) {
    const a = points[n - 1]
    const b = points[n]
    if (a && b) length += Math.hypot(b.x - a.x, b.y - a.y)
  }
  return length
}

/** Where a bolt can fall, in pixels. */
export interface Sky {
  width: number
  top: number
  ground: number
}

/** How many forks a bolt has: from 6th level, many more. */
const forkCount = (level: number) =>
  level < 6 ? 2 + Math.round(level * 0.7) : 9 + (level - 6) * 2

/** A new bolt, starting between two fractions of the sky's width. */
function strike(
  { width, top, ground }: Sky,
  level: number,
  [west, east]: readonly [number, number],
  random: Random,
): Bolt {
  const height = ground - top
  const start = { x: width * between(random, west, east), y: top }
  const lean = Math.min(width, height) * between(random, -0.3, 0.3)
  const end = {
    x: Math.min(width * 0.95, Math.max(width * 0.05, start.x + lean)),
    y: ground,
  }
  const trunk = crooked(start, end, height * 0.09, 6, random)

  const length = lengthTo(trunk, trunk.length - 1)
  const forks: Fork[] = []
  const fork = (root: Point, reach: number, side: number, from: number) => {
    const tip = {
      x: root.x + side * reach * between(random, 0.4, 0.9),
      y: Math.min(ground, root.y + reach),
    }
    const points = crooked(root, tip, reach * 0.14, 4, random)
    forks.push({ from, points })
    return points
  }

  const count = forkCount(level)
  for (let n = 0; n < count; n++) {
    // Spread down the bolt, and shorter towards the ground.
    const index = Math.floor(
      ((n + random()) / (count + 1)) * (trunk.length - 1),
    )
    const root = trunk[index]
    if (!root) continue
    const from = lengthTo(trunk, index) / length
    const reach = height * between(random, 0.12, 0.32) * (1 - from * 0.6)
    const side = random() < 0.5 ? -1 : 1
    const points = fork(root, reach, side, from)
    // From 6th level, every other fork splits again.
    const split = points[Math.floor(points.length / 2)]
    if (level >= 6 && n % 2 === 0 && split) {
      fork(split, reach * 0.5, -side, from + 0.1)
    }
  }
  return { trunk, forks }
}

/** What a spell of this level brings down: one bolt, or for 9th level three in
    quick succession, in different parts of the sky. */
export function strikes(
  sky: Sky,
  level: number,
  random: Random = Math.random,
): Bolt[] {
  const parts: [number, number][] =
    level < 9
      ? [[0.15, 0.85]]
      : [
          [0.08, 0.3],
          [0.7, 0.92],
          [0.4, 0.6],
        ]
  return parts.map((part) => strike(sky, level, part, random))
}
