# 08: Undo and log

**What to build:** Every action on the active character can be undone, back through the session, from an undo button. A short log lists recent actions in plain words, newest first, such as "Cast 2nd: −3".

**Blocked by:** 07

**Status:** resolved

- [x] Undo reverses casts, fund, burn, spend, adjust, both rests and Innate Sorcery changes, one step at a time
- [x] Undo is disabled when there is nothing to undo
- [x] The log shows a readable label and point change for each recent action
- [x] History is per character, capped, and survives a page reload (spec, Further Notes 3)
- [x] A long rest can be undone, so no separate confirmation is needed for it

## Comments

At James's request undo also covers level, mode and maximum bonus changes. If one save of the edit form changes several of these, each is its own step. Name and sheet link changes are not actions, so they are neither logged nor undone.

The log shows the last 10 actions; undo reaches back 50.
