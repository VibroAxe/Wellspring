# Wellspring

A tracker for the point pools of a 2024 sorcerer who casts with spell points instead of spell slots. It exists so a player can spend, convert and recover points at the table without doing the bookkeeping by hand.

## Language

### Pools

**Spell points**:
The pool spent to cast spells, sized by sorcerer level from the 2014 Spell Points variant table.
_Avoid_: mana, slots, SP (ambiguous with sorcery points)

**Sorcery points**:
The sorcerer's class resource, equal to sorcerer level from level 2, spent on Metamagic and conversion.
_Avoid_: SP, sorc points, meta points

**Wellspring**:
The single merged pool that replaces spell points and sorcery points in Wellspring mode. Also the name of the app; where the two could be confused, say "the Wellspring" for the pool and "the app" for the project.
_Avoid_: combined pool, mana pool, single pool

**Sorcerous Wellspring**:
The homebrew feat, described on the explainer, that grants a character the Wellspring; a character in Wellspring mode is a character with this feat.
_Avoid_: using it as the name of the app

**Maximum**:
The value a pool returns to on a long rest: the table value for the sorcerer level plus the character's maximum bonus for that pool.
_Avoid_: base, cap, total

**Maximum bonus**:
A per-character number added to a pool's table maximum, for a DM-granted feat, an item or a similar boon. It stays in place as the character levels, so the pool keeps growing. Standard mode has one for each pool; Wellspring mode shows one, for the Wellspring.
_Avoid_: override, custom max, replacement maximum

**Over-maximum**:
Spell points held above the maximum in Standard mode as a result of funding; they are lost on a long rest.
_Avoid_: overflow, temporary points

### Modes

**Mode**:
The conversion rule a character plays under, chosen at creation: Standard mode or Wellspring mode.
_Avoid_: ruleset, variant

**Standard mode**:
Two separate pools with conversion at the Font of Magic rates: funding is even, burning is lossy.
_Avoid_: RAW mode, strict mode, normal mode

**Wellspring mode**:
The homebrew mode in which both pools merge into the Wellspring and every point is interchangeable; it needs DM approval.
_Avoid_: homebrew mode, merged mode, free mode

### Actions

**Cast**:
Spending the point cost of one spell level from the spell points or the Wellspring.
_Avoid_: use slot, fire

**High-level cast**:
A cast at 6th level or above, allowed once per long rest for each of 6th, 7th, 8th and 9th.
_Avoid_: big cast, limited cast

**Fund**:
In Standard mode, spending sorcery points to gain the same number of spell points, in the fixed amounts that pay for one spell of 1st to 5th level.
_Avoid_: create slot, convert up

**Burn**:
In Standard mode, spending the spell point cost of a spell level to gain sorcery points equal to that level.
_Avoid_: sacrifice, convert down, give up a slot

**Adjust**:
A manual plus or minus on a pool's current value, outside any rule.
_Avoid_: tweak, edit

**Level up**:
A change of sorcerer level during play, which adds the growth in each maximum to the current value without resting.
_Avoid_: level change reset, re-roll

**Long rest**:
The reset that returns every pool to its maximum and restores every once-per-long-rest use.
_Avoid_: full reset, sleep

**Short rest**:
The recovery of points equal to half the sorcerer level (rounded down), once per long rest, from sorcerer level 5.
_Avoid_: partial reset, Sorcerous Restoration (name the feature only when explaining the rule)

**Innate Sorcery use**:
One of the two uses per long rest of the sorcerer's Innate Sorcery feature, tracked as a counter. Once both are gone, a sorcerer of level 7 or above can pay sorcery points to activate it again, which is not a use.
_Avoid_: rage, charges

**Tides of Chaos**:
A Wild Magic feature with one use, back after the next cast or a long rest. Tracked only for characters that have it.
_Avoid_: tides use, ToC

**Luck points**:
The uses of the Lucky feat, all back on a long rest. Tracked only for characters that have it. Not a pool.
_Avoid_: luck dice, inspiration

**Hit points**:
The character's health: current, maximum and temporary. Not a pool, because nothing is cast or converted from them.
_Avoid_: health, HP (in prose)

### App

**Character**:
A saved sorcerer: name, sorcerer level, mode, maximum bonuses, sheet link, look, and current pool state.
_Avoid_: profile, save, sheet

**Active character**:
The one character currently shown and tracked; exactly one is active at a time.
_Avoid_: current, selected

**Backup**:
A file holding every character, saved by the player. Loading one adds its characters and never replaces any.
_Avoid_: export, import, save game

**Sorcerer level**:
The character's level in the sorcerer class, 1 to 20, which sizes every pool; never the total character level.
_Avoid_: character level, level (unqualified)

**Strip**:
The slim, always-visible bar holding the pool numbers, spend buttons, Innate Sorcery uses, Tides of Chaos and luck points if tracked, cast buttons, undo and the menu button.
_Avoid_: header, toolbar, bar

**Drawer**:
The panel that expands from the strip to hold everything not needed every turn.
_Avoid_: menu, panel, sheet

**Sheet link**:
The URL of the character's external character sheet, opened in a new window or optionally embedded.
_Avoid_: D&D Beyond link, iframe URL

**Log**:
The short list of recent actions shown in the drawer, newest first.
_Avoid_: history (reserved for the undo stack), audit trail

**Theme**:
The app's colours, type and ornament, such as Upwelling (the default) or Parchment. Every theme has a light and a dark version, and a choice between those is separate from the theme. The two together are a character's **look**.
_Avoid_: skin, mode (reserved for Standard and Wellspring)

**Explainer**:
The separate, linkable page that presents Wellspring mode as the homebrew feat Sorcerous Wellspring and sets out the Standard mode exchange rates.
_Avoid_: help page, about page
