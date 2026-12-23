/** Only web addresses are allowed, so a sheet link can never run a script. */
export function isValidSheetLink(link: string): boolean {
  if (link === '') return true
  return URL.canParse(link) && /^https?:$/.test(new URL(link).protocol)
}
