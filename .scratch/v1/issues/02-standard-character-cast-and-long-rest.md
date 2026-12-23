# 02: One Standard mode character: pools, cast, adjust and long rest

**What to build:** With a single in-memory Standard mode character whose sorcerer level can be set from 1 to 20, the player sees spell points and sorcery points with their maximums, taps a cast button for any castable spell level to spend its cost, adjusts either pool by hand, and takes a long rest to return to full. This ticket establishes the rules module and the tables.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] The tables in `docs/rules-reference.md` have been checked against the books and corrected if needed (spec, Further Notes 8)
- [ ] Spell point maximum, sorcery point maximum and highest spell level are correct for every sorcerer level 1 to 20, covered by tests
- [ ] No sorcery point pool is shown at sorcerer level 1
- [ ] One cast button per castable level, each showing its cost; unaffordable casts are disabled and refused by the rules module
- [ ] Plus and minus adjust on each pool, with the bounds in the spec
- [ ] Long rest returns both pools to their maximum
- [ ] The rules are pure functions with no dependency on React, tested at the transition function
