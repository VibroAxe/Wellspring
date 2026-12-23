# 01: Concentration reminder after a hit

**What to build:** When a character who is concentrating takes damage, the app shows the difficulty of the Constitution save needed to keep the spell going.

**Blocked by:** none

**Status:** needs-info

- [ ] The rule is checked against the 2024 rulebook and added to `docs/rules-reference.md`, in our own words
- [ ] The player can mark that they are concentrating, and stop, from the strip
- [ ] Taking damage while concentrating shows the save's difficulty; otherwise nothing extra shows
- [ ] The reminder does not get in the way of the next tap
- [ ] The strip still fits at 264 x 885, 360 x 740 and 720 x 400
- [ ] Covered by rules tests

## Questions

1. What is the difficulty? Believed, from memory and unconfirmed, to be 10 or half the damage taken, whichever is higher, up to 30.
2. Does damage that temporary hit points absorb count in full? Believed so, but unconfirmed.
3. What ends it without a save? Believed to be dropping to zero hit points, being incapacitated, or starting another concentration spell.
4. Where does the marker go? The app does not know which spells need concentration (named spells are out of scope), so the player has to set it.
5. Should the app only show the difficulty, or also ask whether the save was made and clear the marker if not?
