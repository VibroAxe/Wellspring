export const points = (count: number | string, pool: 'spell' | 'sorcery') =>
  `${count} ${pool} ${/^\D?1$/.test(String(count)) ? 'point' : 'points'}`

/** With a true minus sign, and a plus sign unless told otherwise. */
export function signed(value: number, plus = '+'): string {
  return value < 0 ? `−${-value}` : `${value > 0 ? plus : ''}${value}`
}
