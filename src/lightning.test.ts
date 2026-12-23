import { expect, test } from 'vitest'
import { strike } from './lightning'

test('a bolt runs from the sky to the ground', () => {
  for (let n = 0; n < 50; n++) {
    const { trunk } = strike(360, 230, 740)
    expect(trunk[0]?.y).toBe(230)
    expect(trunk.at(-1)?.y).toBe(740)
  }
})

test('forks split off the bolt in order, and head for the ground', () => {
  for (let n = 0; n < 50; n++) {
    const { trunk, forks } = strike(360, 230, 740)
    expect(forks.length).toBeGreaterThanOrEqual(4)
    const starts = forks.map(({ from }) => from)
    expect(starts).toEqual([...starts].sort((a, b) => a - b))
    for (const { points } of forks) {
      const [root] = points
      expect(trunk).toContainEqual(root)
      expect(points.at(-1)?.y).toBeGreaterThan(root?.y ?? Infinity)
    }
  }
})
