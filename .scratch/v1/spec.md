# Spec: Wellspring version 1

**Status:** ready-for-agent

Vocabulary is defined in `CONTEXT.md`. Numbers are in `docs/rules-reference.md`. Decisions and their reasons are in `docs/adr/`.

## Problem Statement

A player running a 2024 sorcerer with the 2014 Spell Points variant has two pools to track, conversion rates between them that differ in each direction, a once-per-long-rest limit on each spell level from 6th, and recovery rules on two kinds of rest. Doing this on paper mid-combat is slow and error-prone, and a table that agrees to merge the pools has no tool that supports it.

## Solution

A browser-only tracker, hosted on GitHub Pages, in which the player sets up a sorcerer by name, sorcerer level and mode, and then taps to cast, convert, adjust and rest. It supports Standard mode and Wellspring mode, keeps several saved characters with one active, works offline, and fits in a slim strip so it can sit beside a character sheet in split-screen. A separate explainer page presents Wellspring mode as a homebrew feat that a player can link to their DM.

## User Stories

### Characters

1. As a player, I want to create a character with a name, sorcerer level and mode, so that the pools are sized correctly without my looking up tables.
2. As a player, I want sorcerer level limited to 1 to 20, so that I cannot create an invalid character.
3. As a multiclass player, I want the level to mean sorcerer level, so that my pools are not inflated by other classes.
4. As a player, I want to choose Standard mode or Wellspring mode at creation, so that the tracker matches my table's ruling.
5. As a player, I want a link to the explainer beside the mode choice, so that I understand the difference before choosing.
6. As a player, I want to save several characters, so that I can keep a one-shot character and a campaign character.
7. As a player, I want exactly one active character, so that every button acts on the character I am playing.
8. As a player, I want to switch the active character, so that I can move between games.
9. As a player, I want to edit a character's name, sorcerer level and sheet link, so that I can level up or fix mistakes.
9a. As a player whose DM grants a level up mid-fight, I want the extra points added to what I currently have, so that I gain the new level's growth without a free refill.
10. As a player, I want to change a character's mode after creation, with a confirmation, so that I can follow a DM's later ruling.
11. As a player, I want a mode change to reset the character as a long rest would, so that I never have a half-converted state.
12. As a player, I want to delete a character, with a confirmation, so that old characters do not clutter the list.
13. As a player, I want my characters to still be there when I reopen the app, so that I do not re-enter them each session.
14. As a player, I want to set a maximum bonus for spell points and for sorcery points, so that a DM-granted feat or an item is reflected.
15. As a player, I want to clear a maximum bonus, so that the pool returns to its table value.
15a. As a player with a maximum bonus, I want my pool to keep growing when I level up, so that the bonus is not lost or frozen.

### Casting

16. As a player, I want one cast button per spell level I can cast, so that I never see levels beyond my reach.
17. As a player, I want each cast button to show its point cost, so that I know what a tap will spend.
18. As a player, I want a cast button disabled when I cannot afford it, so that my pool never goes negative.
19. As a player, I want each of 6th to 9th level to be castable once per long rest, so that the high-level cast limit is enforced for me.
20. As a player, I want a used high-level cast to look used, so that I can see what I have left at a glance.
21. As a player, I want to adjust around the limits by hand, so that a DM ruling can always be reflected.

### Standard mode

22. As a Standard mode player, I want to see spell points and sorcery points as two separate numbers with their maximums, so that I know both pools.
23. As a Standard mode player, I want to spend and regain sorcery points one at a time, so that I can pay for Metamagic.
24. As a Standard mode player, I want to fund spell points from sorcery points in the amounts for 1st to 5th level, so that conversion follows Font of Magic.
25. As a Standard mode player, I want fund options hidden until my sorcerer level allows them, so that I cannot fund too early.
26. As a Standard mode player, I want funded spell points to be able to go over-maximum, so that funding is not wasted when my pool is full.
27. As a Standard mode player, I want over-maximum points clearly marked, so that I know they vanish on a long rest.
28. As a Standard mode player, I want to burn any spell level I can cast for sorcery points, so that I can recover Metamagic fuel.
29. As a Standard mode player, I want a warning before burning 6th level or above, so that I understand the poor rate and the lost high-level cast.
30. As a Standard mode player, I want a burn at 6th or above to use that level's high-level cast, so that the limit cannot be sidestepped.
31. As a Standard mode player, I want to be asked before a burn that would exceed my sorcery point maximum, so that I can cancel or accept the lost points.
32. As a level 1 sorcerer, I want no sorcery point pool shown, so that the display matches the class.

### Wellspring mode

33. As a Wellspring mode player, I want one pool whose maximum is my spell points plus my sorcery points, so that I track a single number.
34. As a Wellspring mode player, I want casts and sorcery point costs to draw from the same pool, so that I never convert.
35. As a Wellspring mode player, I want quick spend buttons for small amounts, so that paying for Metamagic is one tap.
36. As a Wellspring mode player, I want no fund or burn controls, so that the screen is not cluttered by things that do not apply.
37. As a Wellspring mode player, I want the high-level cast limit to still apply, so that the homebrew changes only the pools.

### Rests and other resources

38. As a player, I want a long rest button, so that every pool and every once-per-long-rest use returns to full.
39. As a player, I want a confirmation or an undo for a long rest, so that a mis-tap does not wipe my state.
40. As a sorcerer of level 5 or above, I want a short rest button that returns half my sorcerer level in points once per long rest, so that the recovery feature is tracked.
41. As a Standard mode player, I want the short rest to restore sorcery points only, so that it does not hand back spell points.
42. As a Wellspring mode player, I want the short rest to restore into the Wellspring up to its maximum, so that it works with one pool.
43. As a player below sorcerer level 5, I want the short rest shown but disabled, with the reason, so that I am not given a feature I lack or left looking for it.
44. As a player, I want to track my two Innate Sorcery uses, so that I know whether I can activate it.
45. As a player, I want manual plus and minus on every current value, so that I can correct mistakes and apply rulings.

### At the table

46. As a player, I want the pools, cast buttons, undo and menu in a slim strip, so that the tracker takes little of my screen.
47. As a player, I want everything else in a drawer I can open and close, so that rarely used controls stay out of the way.
48. As a player on a phone, I want buttons large enough to tap reliably, so that I do not mis-cast.
49. As a player on a Galaxy Z Fold in split-screen, I want the strip to stay usable in a short window, so that my character sheet can fill the other half.
50. As a player, I want a button that opens my sheet link, so that I can reach my character sheet quickly.
51. As a player, I want an optional embedded sheet below the strip, off by default, so that I can use it if my sheet provider allows framing.
52. As a player, I want to undo actions back through the session, so that mis-taps cost nothing.
53. As a player, I want a short log of recent actions, so that I can check what I just did.
54. As a player with poor signal, I want the app to work offline and install to my home screen, so that it is dependable at the table.

### Explainer

55. As a player, I want a separate explainer page with its own address, so that I can send it to my DM.
56. As a DM, I want Wellspring mode described as a homebrew feat, so that I can judge it the way I judge any homebrew.
57. As a DM, I want the Standard mode exchange rates on the same page, so that I can see what the feat changes.
58. As the site owner, I want the explainer written in original wording with a fan-content notice, so that a public site does not reproduce rulebook text.

## Implementation Decisions

- **Rules module.** A pure module holds the tables and a transition function: character state plus action gives the next state, or a refusal with a reason. Actions: cast, fund, burn, spend, adjust, short rest, long rest, use or restore Innate Sorcery, set level, set mode, set maximum bonus. It has no knowledge of React or storage.
- **Derived values.** Maximums, castable levels, available fund and burn options and button enablement are derived from the character by pure selectors, never stored.
- **Character state.** Identity and settings (id, name, sorcerer level, mode, the two maximum bonuses (zero by default), sheet link, embed flag) plus play state (current spell points and sorcery points, or current Wellspring; which high-level casts are used; whether the short rest is used; Innate Sorcery uses remaining).
- **Level up.** Changing sorcerer level adds the change in each maximum to the matching current value: the growth in spell points to spell points and the growth in sorcery points to sorcery points, or their sum to the Wellspring. Nothing else is reset: used high-level casts, the short rest and Innate Sorcery uses stay as they are, and newly castable levels become available at once. A maximum bonus is added on top of the table value, so a pool with a bonus grows by the same amount. Changing a bonus mid-session likewise adds the change to the current value. Lowering the level subtracts the difference, never below zero. See ADR 0010.
- **Mode.** Standard mode keeps two current values; Wellspring mode keeps one. Changing mode replaces the play state with a fresh long-rested state. New characters start in Wellspring mode, which is offered first.
- **Refusals over clamps.** An action that is not allowed (cannot afford, high-level cast used) is refused, and the control is disabled, with the reason available to the interface. Adjust is the escape hatch. The one clamp is a burn that would exceed the sorcery point maximum: the player is asked first, and the excess is lost if they accept (ADR 0003).
- **Adjust bounds.** Current values never go below zero. Sorcery points and the Wellspring never go above their maximum. Standard mode spell points may go above their maximum.
- **History.** Each character keeps a capped stack of previous play states with a label per action. Undo pops it; the log reads the labels. It is saved with the character so that a tab reload mid-session does not lose it.
- **Persistence.** One versioned record in local storage holds the characters and the active character's id. Loading validates the record and migrates older versions.
- **Interface.** React components render from the active character and dispatch actions. The strip is always visible and holds the pools, spend, Innate Sorcery and cast buttons; the drawer holds rests, fund and burn, adjust, the log, character switching and settings.
- **Routing.** Hash-based, with the tracker as the default view and the explainer at its own hash address.
- **Offline.** A web app manifest and a service worker that caches the built assets.
- **Delivery.** Vite build with the base path set to the repository name; a GitHub Actions workflow runs the tests, builds and publishes to GitHub Pages on each push to main.

## Testing Decisions

- A good test states a rule from `docs/rules-reference.md` as behaviour: given this character and this action, this is the next state or this refusal. It does not inspect internals.
- The rules module is tested exhaustively at the transition function: every table row, every sorcerer level's maximums, each action in both modes, each refusal, rests, and mode and level changes.
- Persistence is tested at its boundary: save then load returns the same characters; a corrupt or older record is handled.
- The interface gets a small number of tests through the rendered app for the main paths (create a character, cast, undo, long rest), using the same seam a user would: what is on screen and what can be tapped.
- No prior art exists; this is a new repository.

## Out of Scope

- Other classes, multiclass spell point totals, and total character level.
- Named spells, spell lists and prepared spells.
- Metamagic as named buttons, Tides of Chaos, wild magic surges, and the effects of Innate Sorcery.
- Export, import, sync and accounts.
- A browser extension or userscript that integrates with a character sheet site.
- Dice rolling and anything beyond point tracking.

## Further Notes

Assumptions made while writing this spec that were not explicitly agreed. Confirm or change them before or during implementation:

1. Changed: a burn that would exceed the sorcery point maximum asks the player, who can cancel or accept the lost points. (The assumption was that it is refused.)
2. Confirmed: lowering a character's sorcerer level subtracts the difference in each maximum from the current value, never below zero. (Raising it is agreed: see ADR 0010.)
3. Confirmed: undo history is capped at 50 actions and saved with the character. Undo also reverses a level up, a change of mode and a change of maximum bonus.
4. Confirmed: adjust may take Standard mode spell points over-maximum but never takes sorcery points or the Wellspring above their maximum.
5. Confirmed for version 1: the level 7 option to pay sorcery points to activate Innate Sorcery is not modelled; the player uses the spend or adjust buttons. It has its own later ticket, `.scratch/innate-sorcery/issues/01-pay-to-activate.md`.
6. Checked: the GitHub repository is `VibroAxe/Wellspring`. The Pages base path follows the repository name; the deploy workflow reads it from GitHub Pages, so a rename or a custom domain needs no code change.
7. Confirmed: the MIT licence names James Kinsman as the copyright holder.
8. Confirmed: the values in every table in `docs/rules-reference.md`, which were first written from memory.
