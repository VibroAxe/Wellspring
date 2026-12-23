# 07: Saved characters

**What to build:** The player creates characters with a name, sorcerer level and mode (with a link to the explainer beside the mode choice), sees a list of them, makes one active, edits and deletes them, and finds them all still there after closing and reopening the browser. Each character can carry a maximum bonus for each pool and a sheet link.

**Blocked by:** 06

**Status:** ready-for-agent

- [ ] Create, edit and delete characters; delete asks for confirmation
- [ ] Exactly one character is active; switching changes what the tracker shows
- [ ] First visit with no characters leads straight to creating one
- [ ] Characters and their play state persist in local storage under a versioned record
- [ ] A corrupt or missing record is handled without a crash
- [ ] A maximum bonus (added to the table value; zero by default) can be set and cleared for each pool, and maximums follow it in both modes
- [ ] Changing a maximum bonus adds the change to the current value, never below zero
- [ ] Raising sorcerer level adds the growth in each maximum to the current value (spell points and sorcery points separately, or their sum to the Wellspring) and resets nothing else (ADR 0010)
- [ ] A pool with a maximum bonus grows on level up by the same amount as one without
- [ ] Lowering sorcerer level subtracts the difference, never below zero (spec, Further Notes 2)
- [ ] Level up is covered by rules tests in both modes, including mid-session with points spent and high-level casts used
