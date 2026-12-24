# 02: Selectable themes

**What to build:** The player picks the app's look from several themes in the drawer. Each theme has a light and a dark version. Not part of version 1.

**Blocked by:** 01

**Status:** resolved

- [x] The drawer lists the themes and applies a choice at once
- [x] Each theme changes only colours and type, never layout or tap target size
- [x] Every theme meets WCAG AA contrast in both light and dark
- [x] The choice is remembered in this browser and works offline

## Questions

1. Which themes? Version 1 ships Upwelling. James wants Parchment back as a choice: its colours are now in `src/styles.css`. Arcane is another candidate; see the notes below.
2. Is the theme one setting for the app, or one per character?

## Notes on Arcane

The first mock-up (violet and teal, rounded corners, sans-serif) read as psionic rather than arcane. The second is a spellbook by candlelight:

- Dark: midnight blue `#090d1a` and `#101730`, gilt `#d9b65a` for cast buttons, spell points in gold `#e6c56c`, sorcery points in ember `#ff9a5c`, text `#f1e8cf`
- Light: aged paper `#e9e4d4` and `#f6f2e6`, ink blue `#1b2a52` cast buttons with gilt lettering `#f3dc9a`, sorcery points in rust `#8a3b12`, text `#141c33`
- Serif type with small capitals, near-square corners, a thin inner rule on the cast buttons and a double rule under the strip
- A faint summoning circle behind the drawer, a star before each heading, and a slight glow on the pool numbers

## After the first deploy

James finds Parchment, and the sigils and small capitals of the second Arcane, more wizard than sorcerer: book learning where a sorcerer is raw, natural power. Two looks without any of that were mocked up, sharing the midnight, gold and ember colours, softer corners, plain headings, and cast buttons that grow hotter with spell level:

- Veins: branching veins of power rising from the bottom of the drawer
- Upwelling: a glow and sparks welling up from below

James chose Upwelling with lightning and some animation, and it replaced Parchment. Its backdrop is `src/Upwelling.tsx`, so a theme needs to say whether it has a backdrop as well as naming its colours.

## Comments

Ships Upwelling (the default) and Parchment. James wants the look, both theme and light or dark, to belong to each character. A new character starts with Upwelling, following the device. Arcane is left out until wanted.

The saved record is now version 2. Version 1 records load with the default look.

Parchment has no backdrop, so no lightning either; the drawer says so. To add a theme, name it in `THEMES` in `src/look.ts` and give it a block in `src/styles.css`.

Lowest text contrast, buttons that cannot be used aside: 5.74 to 1 (Parchment, light); AA asks for 4.5.

James then asked for the sigils from the second Arcane on Parchment, flaring in place of the lightning. The backdrop is `src/Sigils.tsx`: four circles in faint ink, with made-up glyphs. They flare whenever lightning would strike, brighter for a higher spell level; levels 5 and 6 light two, 7 and 8 three, and level 9 all four. They light one after another, as a build-up of power, then go out together.
