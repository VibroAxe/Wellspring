import { expect, test } from 'vitest'
import { strikes } from './lightning'

const SKY = { width: 360, top: 230, ground: 740 }
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const boltsOfEveryLevel = () => LEVELS.flatMap((level) => strikes(SKY, level))

test('a bolt runs from the sky to the ground', () => {
  for (const { trunk } of boltsOfEveryLevel()) {
    expect(trunk[0]?.y).toBe(230)
    expect(trunk.at(-1)?.y).toBe(740)
  }
})

test('forks split off along the bolt and head for the ground', () => {
  for (const { trunk, forks } of boltsOfEveryLevel()) {
    const joints = [trunk, ...forks.map(({ points }) => points)].flat()
    for (const { points, from } of forks) {
      expect(joints).toContainEqual(points[0])
      expect(points.at(-1)?.y).toBeGreaterThan(points[0]?.y ?? Infinity)
      expect(from).toBeGreaterThanOrEqual(0)
      expect(from).toBeLessThan(1.1)
    }
  }
})

test('higher levels fork more, above all from 5th', () => {
  const forks = LEVELS.map((level) => strikes(SKY, level)[0]?.forks.length ?? 0)
  expect(forks).toEqual([...forks].sort((a, b) => a - b))
  expect(forks[4]).toBeGreaterThanOrEqual(2 * (forks[3] ?? Infinity))
})

test('7th and 8th level bring down two bolts, 9th three and the rest one', () => {
  expect(LEVELS.map((level) => strikes(SKY, level).length)).toEqual([
    1, 1, 1, 1, 1, 1, 2, 2, 3,
  ])
})
