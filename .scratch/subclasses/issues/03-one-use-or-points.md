# 03: Features with one use, or points for another

**What to build:** One kind of button for every subclass feature that has a single use per long rest. Where the feature allows it, a further use costs points, as Innate Sorcery already does. The numbers below are from memory. James to confirm them against the book first, then add them to `docs/rules-reference.md`.

| Subclass   | Level | Feature             | Another use costs   |
| ---------- | ----- | ------------------- | ------------------- |
| Aberrant   | 18    | Warping Implosion   | 5 sorcery points    |
| Clockwork  | 14    | Trance of Order     | 5 sorcery points    |
| Clockwork  | 18    | Clockwork Cavalcade | 7 sorcery points    |
| Draconic   | 14    | Dragon Wings        | 3 sorcery points    |
| Draconic   | 18    | Dragon Companion    | long rest only      |
| Wild Magic | 18    | Tamed Surge         | long rest only      |

**Blocked by:** 01

**Status:** needs-info

- [ ] The features are a table in the rules module, so that another one is a new row and not new code
- [ ] A button shows a dot while the use is left, then the cost, or is disabled until a long rest
- [ ] In Wellspring mode the cost comes from the Wellspring, as for Innate Sorcery
- [ ] Each use is logged and can be undone
- [ ] Covered by rules tests

## Questions

1. Space: a level 18 Clockwork sorcerer with luck points would have five buttons beside Spend (Innate, Restore Balance, Trance, Cavalcade, Luck). The strip must not gain a line, so this needs a mock-up before it is built.
