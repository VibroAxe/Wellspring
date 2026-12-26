# 01: Hit dice on a short rest

**What to build:** The app counts the character's hit dice, and the player spends them during a short rest to regain hit points.

**Blocked by:** none

**Status:** wontfix

- [ ] The rules are checked against the 2024 rulebook and added to `docs/rules-reference.md`, in our own words
- [ ] The drawer shows how many hit dice are left
- [ ] The player can spend one and enter the hit points regained
- [ ] A long rest returns the right number
- [ ] Shown only for a character with a hit point maximum
- [ ] Each change is logged and can be undone
- [ ] Characters saved before this still load
- [ ] Covered by rules tests

## Questions

1. How many come back on a long rest? Believed to be all of them in the 2024 rules, and half in 2014, but unconfirmed.
2. The app knows only the sorcerer level, not the total character level (ADR 0005). Is counting sorcerer hit dice (believed to be d6) enough?
3. Does the player roll and type the result, or should the app roll? Version 1 ruled out dice rolling.
4. Short rest today is a once per long rest button that returns points. Hit dice can be spent on any short rest, so they need to work when that button is used up. Should they sit beside it or behind it?

## Notes

Needs a new version of the saved record; see `VERSION` in `src/characters/storage.ts`.

## Comments

James decided against this: the player can roll and count hit dice by hand, then enter the result with Heal.
