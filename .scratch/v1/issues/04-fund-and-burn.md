# 04: Fund and burn in Standard mode

**What to build:** A Standard mode player converts between the pools. Fund spends sorcery points for the same number of spell points in the amounts for 1st to 5th level, gated by sorcerer level, and may take spell points over-maximum. Burn spends a castable level's spell point cost for sorcery points equal to that level, with a warning from 6th.

**Blocked by:** 02, 03

**Status:** resolved

- [x] Fund options match the table and appear only at the required sorcerer level and when affordable
- [x] Funding can take spell points over-maximum; the surplus is clearly marked and is lost on a long rest
- [x] Burn is offered for every castable level that is affordable; one that would exceed the sorcery point maximum asks first, and the player can cancel or accept the lost points
- [x] Burning 6th level or above shows a warning naming the poor rate and the lost high-level cast, and needs confirmation
- [x] Burning 6th level or above uses that level's high-level cast and is unavailable once it is used
- [x] Every row of both conversion tables is covered by a rules test

## Comments

James changed the third criterion: a burn that would exceed the sorcery point maximum was to be unavailable, and now prompts instead (ADR 0003 amended).

A fund or burn the character cannot afford is shown disabled with the reason, as cast buttons are, rather than hidden. This follows the spec's "Refusals over clamps" and keeps the buttons from moving. Fund options above the character's sorcerer level are hidden.
