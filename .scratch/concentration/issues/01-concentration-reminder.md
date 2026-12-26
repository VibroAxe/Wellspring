# 01: Concentration reminder after a hit

**What to build:** When a character takes damage, the app shows the difficulty of the Constitution save needed to keep the spell going.

**Blocked by:** none

**Status:** resolved

- [x] The rule is in `docs/rules-reference.md`, in our own words, and confirmed by James
- [x] Every hit shows the save's difficulty, in the strip and in the log
- [x] It does not get in the way of the next tap
- [x] The strip still fits at 264 x 885, 360 x 740 and 720 x 400
- [x] Covered by rules tests

## Questions

1. What is the difficulty? Believed, from memory and unconfirmed, to be 10 or half the damage taken, whichever is higher, up to 30.
2. Does damage that temporary hit points absorb count in full? Believed so, but unconfirmed.
3. What ends it without a save? Believed to be dropping to zero hit points, being incapacitated, or starting another concentration spell.
4. Where does the marker go? The app does not know which spells need concentration (named spells are out of scope), so the player has to set it.
5. Should the app only show the difficulty, or also ask whether the save was made and clear the marker if not?

## Comments

James confirmed the difficulty, rounded down, and that temporary hit points make no difference. They wanted it simple: no marker for concentrating and nothing to answer, only a label with the DC of the last hit. It goes away at a rest, and does not show for a hit that leaves no hit points.

It was first a line of its own below the strip's buttons. Screen space is short, so it now shares the line with the name in the hit point box.
