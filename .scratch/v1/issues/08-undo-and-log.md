# 08: Undo and log

**What to build:** Every action on the active character can be undone, back through the session, from an undo button. A short log lists recent actions in plain words, newest first, such as "Cast 2nd: −3".

**Blocked by:** 07

**Status:** ready-for-agent

- [ ] Undo reverses casts, fund, burn, spend, adjust, both rests and Innate Sorcery changes, one step at a time
- [ ] Undo is disabled when there is nothing to undo
- [ ] The log shows a readable label and point change for each recent action
- [ ] History is per character, capped, and survives a page reload (spec, Further Notes 3)
- [ ] A long rest can be undone, so no separate confirmation is needed for it
