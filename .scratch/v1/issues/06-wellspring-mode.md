# 06: Wellspring mode

**What to build:** A character can be in Wellspring mode: one pool whose maximum is the spell point maximum plus the sorcery point maximum. Casts and sorcery point costs spend from it, quick spend buttons cover small amounts, there is no fund or burn, the high-level cast limit still applies, and the short rest restores into the Wellspring. Changing mode asks for confirmation and resets the character as a long rest would.

**Blocked by:** 03, 04, 05

**Status:** ready-for-agent

- [ ] Wellspring maximum is correct for every sorcerer level, covered by tests
- [ ] Casting spends from the Wellspring; high-level casts remain once per long rest
- [ ] Quick spend buttons for 1, 2 and 3 points, plus adjust
- [ ] No fund, burn or over-maximum in Wellspring mode
- [ ] Short rest restores half the sorcerer level into the Wellspring, capped at its maximum, once per long rest
- [ ] Switching mode in either direction confirms, then produces a fresh long-rested state
