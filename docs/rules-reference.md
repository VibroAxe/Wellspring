# Rules reference

The numbers the app implements. They were written from memory during design. James Kinsman has since confirmed the values in every table. The sources are the 2014 Dungeon Master's Guide (Spell Points variant) and the 2024 Player's Handbook (Sorcerer).

## Spell points by sorcerer level

| Sorcerer level | Spell points | Highest spell level |
|---|---|---|
| 1 | 4 | 1st |
| 2 | 6 | 1st |
| 3 | 14 | 2nd |
| 4 | 17 | 2nd |
| 5 | 27 | 3rd |
| 6 | 32 | 3rd |
| 7 | 38 | 4th |
| 8 | 44 | 4th |
| 9 | 57 | 5th |
| 10 | 64 | 5th |
| 11 | 73 | 6th |
| 12 | 73 | 6th |
| 13 | 83 | 7th |
| 14 | 83 | 7th |
| 15 | 94 | 8th |
| 16 | 94 | 8th |
| 17 | 107 | 9th |
| 18 | 114 | 9th |
| 19 | 123 | 9th |
| 20 | 133 | 9th |

## Cost to cast

| Spell level | Point cost |
|---|---|
| 1st | 2 |
| 2nd | 3 |
| 3rd | 5 |
| 4th | 6 |
| 5th | 7 |
| 6th | 9 |
| 7th | 10 |
| 8th | 11 |
| 9th | 13 |

A character can cast only up to the highest spell level for their sorcerer level. Each of 6th, 7th, 8th and 9th level can be cast once per long rest (a high-level cast).

## Sorcery points

- None at sorcerer level 1.
- From level 2, the maximum equals the sorcerer level.
- Sorcery points can never exceed their maximum.

## Standard mode conversion

### Fund: sorcery points to spell points

| Pays for a spell of | Sorcery points spent | Spell points gained | Sorcerer level needed |
|---|---|---|---|
| 1st | 2 | 2 | 2 |
| 2nd | 3 | 3 | 3 |
| 3rd | 5 | 5 | 5 |
| 4th | 6 | 6 | 7 |
| 5th | 7 | 7 | 9 |

Funding may take spell points over-maximum. Over-maximum points are lost on a long rest.

### Burn: spell points to sorcery points

| Level burned | Spell points spent | Sorcery points gained |
|---|---|---|
| 1st | 2 | 1 |
| 2nd | 3 | 2 |
| 3rd | 5 | 3 |
| 4th | 6 | 4 |
| 5th | 7 | 5 |
| 6th | 9 | 6 |
| 7th | 10 | 7 |
| 8th | 11 | 8 |
| 9th | 13 | 9 |

- Only levels the character can cast may be burned.
- Burning 6th level or above shows a warning (poor rate, and it uses that level's high-level cast) and consumes that level's high-level cast. It is unavailable if that cast has already been used.
- A burn that would take sorcery points above their maximum fills them to the maximum and loses the excess. The player is told how many would be lost and can cancel or accept.
- There is no burning at sorcerer level 1, which has no sorcery points.

## Wellspring mode

- Wellspring maximum = spell point maximum + sorcery point maximum.
- Casting and anything that costs sorcery points (Metamagic, for example) both spend from the Wellspring, one for one.
- There is no fund or burn, and no over-maximum.
- The high-level cast limit still applies.

## Rests

- **Long rest**: every pool returns to its maximum (over-maximum points are lost), high-level casts, the short rest and Innate Sorcery uses are restored.
- **Short rest** (sorcerer level 5 and above, once per long rest): regain points equal to half the sorcerer level, rounded down.
  - Standard mode: sorcery points only, capped at their maximum. Spell points are untouched.
  - Wellspring mode: into the Wellspring, capped at its maximum.

## Maximum bonus

Each pool's maximum is its table value plus the character's maximum bonus for that pool (zero by default; it may be negative). In Wellspring mode the two bonuses are summed along with the two table values, and the player sees and sets only their total. Setting or changing a bonus mid-session adds the change to the current value, as a level up does.

## Level up

A level up can happen mid-session, even mid-fight, with DM approval, so it is not a rest.

- Raising sorcerer level adds the growth in each maximum to the current value. Example: level 4 to 5 in Standard mode adds 10 spell points (17 to 27) and 1 sorcery point (4 to 5); in Wellspring mode it adds 11.
- Nothing else changes: used high-level casts, the short rest and Innate Sorcery uses stay as they are. Newly castable spell levels are available at once.
- Hit point maximum and luck points depend on things the app does not know, so a change of level asks the player to check them.
- A maximum bonus is unaffected: it is added on top of the new level's table value, so a pool with a bonus grows by the same amount as one without.
- Lowering sorcerer level subtracts the difference, never below zero.
- Only a long rest returns pools to full.

## Hit points

Optional: tracked once the player gives a maximum, in either mode.

- Damage comes off temporary hit points first, then hit points, stopping at zero. Death saves are not tracked.
- Healing stops at the maximum and does not restore temporary hit points.
- A long rest restores all hit points. A short rest does not change them; hit dice are not tracked.
- Raising the maximum adds the growth to the current value; lowering it only caps the current value.
- New temporary hit points replace any that are left rather than adding to them, and a long rest ends them. Confirmed by James.
- A hit on someone who is concentrating calls for a save to keep the spell. Its DC is half the damage, rounded down, but at least 10 and at most 30. Damage that temporary hit points absorb counts in full. Confirmed by James. The app shows the DC for every hit, as it does not know who is concentrating, except one that leaves no hit points, when there is no save to make.

## Innate Sorcery

Two uses per long rest, tracked as a simple counter. From sorcerer level 7, once both are gone, it can be activated again for 2 sorcery points each time (2 Wellspring points in Wellspring mode); the count stays at zero. The app does not model its effects. Cost and level confirmed by James.

## Tides of Chaos

For Wild Magic sorcerers, tracked only if the player ticks it for the character. It has one use, which costs no points. Casting a spell or taking a long rest brings it back; a short rest, spending sorcery points, funding and burning do not. The cast that brings it back also calls for a roll on the Wild Magic Surge table, so the app gives a reminder. Confirmed by James. The app does not model its effects, nor those of the surge.

## Luck points

For the Lucky feat, tracked once the player says they have it. The number is the proficiency bonus, which goes by total character level. The app does not know that, so until the player enters a number it goes by the sorcerer level: 2 at levels 1 to 4, and 1 more every four levels, up to 6 from level 17. Each use takes one, and a long rest brings them all back. Raising the number adds the growth to those left; lowering it only caps them. The app does not model what a luck point does to a roll.
