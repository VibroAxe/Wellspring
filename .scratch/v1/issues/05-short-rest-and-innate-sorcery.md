# 05: Short rest recovery and Innate Sorcery uses

**What to build:** From sorcerer level 5, a short rest button returns sorcery points equal to half the sorcerer level, rounded down, capped at the maximum, once per long rest. A counter tracks the two Innate Sorcery uses. A long rest restores both.

**Blocked by:** 02

**Status:** resolved

- [x] The short rest is disabled below sorcerer level 5, with the reason shown
- [x] It restores sorcery points only, never spell points, and never above the maximum
- [x] It can be used once, then is unavailable until a long rest
- [x] Innate Sorcery shows uses remaining out of two, with use and restore controls
- [x] Long rest restores the short rest and the Innate Sorcery uses
- [x] Covered by rules tests, including odd sorcerer levels

## Comments

A short rest that would exceed the maximum is capped without asking, unlike a burn: James's decision.

Paying sorcery points to activate Innate Sorcery is left to `.scratch/innate-sorcery/issues/01-pay-to-activate.md`.

The short rest was first hidden below level 5. James tested a level 3 character and took it for a bug, so it is now shown disabled with an explanation.
