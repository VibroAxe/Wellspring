# 02: Check the numbers the app cannot work out when the level changes

**What to build:** Saving a character with a higher or lower sorcerer level asks the player to check the hit point maximum and the number of luck points, as the app cannot work those out.

**Blocked by:** 01

**Status:** resolved

- [x] Asks only for what the character tracks, and not at all when that is nothing
- [x] Filled in with the current numbers, so that nothing has to be typed if they are right
- [x] Cancelling goes back to the form without saving
- [x] Until the player enters a number, luck points follow the level and no number is saved; an entered number is saved and kept
