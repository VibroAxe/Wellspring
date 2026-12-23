# 01: Pay sorcery points to activate Innate Sorcery

**What to build:** From sorcerer level 7, once both Innate Sorcery uses are gone, the player can activate it again by paying sorcery points. One tap takes the points, so the player does not have to remember the cost and use adjust. Not part of version 1.

**Blocked by:** version 1 tickets 05 and 06 (`.scratch/v1/issues/`)

**Status:** resolved

- [x] The cost and conditions are checked against the 2024 Player's Handbook and added to `docs/rules-reference.md`
- [x] Offered only from sorcerer level 7 and only when no Innate Sorcery uses remain
- [x] Spends sorcery points in Standard mode and Wellspring points in Wellspring mode; refused when the character cannot afford it
- [x] Does not change the count of Innate Sorcery uses
- [x] Covered by rules tests in both modes
- [x] Innate Sorcery is in the strip, not the drawer: a dot for each use left, then the cost

## Comments

James confirmed the cost (2 sorcery points, from level 7, the same from the Wellspring) and asked for Innate Sorcery to be in the strip as a resource like the pools. Restoring a use by hand is rare, so it moved to Adjust, beside restoring high-level casts.

An activation that is paid for brings down lightning, as any use of sorcery points does. A free use does not.
