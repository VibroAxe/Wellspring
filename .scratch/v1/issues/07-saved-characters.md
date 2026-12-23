# 07: Saved characters

**What to build:** The player creates characters with a name, sorcerer level and mode (with a link to the explainer beside the mode choice), sees a list of them, makes one active, edits and deletes them, and finds them all still there after closing and reopening the browser. Each character can carry a maximum bonus for each pool and a sheet link.

**Blocked by:** 06

**Status:** resolved

- [x] Create, edit and delete characters; delete asks for confirmation
- [x] Exactly one character is active; switching changes what the tracker shows
- [x] First visit with no characters leads straight to creating one
- [x] Characters and their play state persist in local storage under a versioned record
- [x] A corrupt or missing record is handled without a crash
- [x] A maximum bonus (added to the table value; zero by default) can be set and cleared for each pool, and maximums follow it in both modes
- [x] Changing a maximum bonus adds the change to the current value, never below zero
- [x] Raising sorcerer level adds the growth in each maximum to the current value (spell points and sorcery points separately, or their sum to the Wellspring) and resets nothing else (ADR 0010)
- [x] A pool with a maximum bonus grows on level up by the same amount as one without
- [x] Lowering sorcerer level subtracts the difference, never below zero (spec, Further Notes 2)
- [x] Level up is covered by rules tests in both modes, including mid-session with points spent and high-level casts used

## Comments

Decided with James:

- Deleting the active character makes the next in the list active, or the one before it at the end of the list. With none left, the app goes to creating one.
- A record that cannot be read is never wiped silently. The app says so and asks yes or no. Yes keeps a copy under a separate local storage key before starting fresh; no changes nothing.

Sorcerer level and mode are changed on the character's edit form, so a stray tap during play cannot change them. The sheet link is stored and checked here; ticket 09 adds the button that opens it.
