# 01: Back up characters to a file

**What to build:** The player saves their characters to a file and loads them again later, on the same device or another. Characters exist only in the browser they were made in, so clearing its data loses them.

**Blocked by:** none

**Status:** resolved

- [x] The drawer saves every character to one file, readable by this and later versions of the app
- [x] A file from an older version loads, upgraded in the same way as an older saved record
- [x] A file that is damaged, or from a newer version, is refused with the reason, and nothing changes
- [x] Loading never removes or replaces a character without asking first
- [x] Also reachable when there are no characters yet, so that a new device can start from a file
- [x] Works offline and in the installed app on Android

## Plan

- The file can be the saved record itself: `load()` in `src/characters/storage.ts` already checks and upgrades one, and would need splitting so that it can take text from a file.
- ADR 0006 left export out of version 1 on purpose, so amend it.

## Questions

1. When a file is loaded, are its characters added to those already here, or do they replace them? Adding is the safer start.
2. If a character with the same name is already here, keep both or ask?
3. All characters in one file, or one at a time as well?
4. Should the app remind the player to back up?

## Comments

James chose to add a file's characters to those already here. The other questions were settled with the simplest safe answer: a character with the same name is kept as well, with a number after its name, unless it is identical, when it is left out; one file holds every character; and there are no reminders.

Not yet tried on a real Android phone.
