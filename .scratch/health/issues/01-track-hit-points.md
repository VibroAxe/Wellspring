# 01: Hit points in the strip

**What to build:** Hit points sit in the strip as another resource, with a quick way to take damage and heal. With them, a Wellspring mode character can run a whole combat from the strip, and the character sheet below only has to be read. Version 1 ruled out anything beyond point tracking; James has chosen to widen that.

**Blocked by:** `.scratch/innate-sorcery/issues/01`

**Status:** resolved

- [x] The character form takes a hit point maximum; a character without one shows no hit points
- [x] The strip shows current and maximum hit points, with a bar
- [x] Any amount of damage can be taken from the strip (tap the hit points for a pad)
- [x] Temporary hit points are tracked, and damage comes off them first
- [x] Works the same in both modes
- [x] Hit points can be healed, never above the maximum or below zero
- [x] A long rest restores them all
- [x] Each change is logged and can be undone
- [x] Characters saved before this still load
- [x] The strip still fits beside a sheet at 264 x 885, 360 x 740 and 720 x 400

## Plan

- **Rules:** hit points are not a pool of points to cast from, so they belong beside `innateSorceryUses` in the state that both modes share, not in `Pool`. Actions: take damage, heal, set temporary hit points, set maximum.
- **Strip:** `PoolGauge` in `src/Strip.tsx` can show hit points, and `QuickAmounts` is there if one-tap amounts turn out to be wanted. They go in the `resources` row, which wraps.
- **Room:** see the strip heights in the comments. Another row costs 52 px, so a short window may have to choose what to show.
- **Storage:** saved records need a version 3, and `load()` in `src/characters/storage.ts` must fill in what versions 1 and 2 lack, as it already does for the look (ADR 0006).

## Comments

Strip heights with Innate Sorcery added, Noto Serif, every spell level castable:

| Window | Standard mode | Wellspring mode |
| --- | --- | --- |
| 264 px wide | 395 px | 340 px |
| 360 px wide | 232 px | 232 px |
| 720 px wide | 124 px | 124 px |

James's answers: track temporary hit points; show hit points in both modes; no death saves. The 1, 2, 3 buttons first mentioned were meant for Innate Sorcery, not hit points, and the single Innate button replaced them. To be designed later.

First cut: hit points are a pool in the strip, and tapping them opens a pad (`src/HitPointPad.tsx`) to enter an amount and choose Damage, Heal or Temp. Each shows what it would leave. The saved record is version 3. In Wellspring mode the strip is no taller at 360 or 720 px, and one row taller at 264 px; Standard mode gains a row below 700 px.

James confirmed the temporary hit point rules and asked for effects: a hit flashes red around the edges of the window, and healing bursts gold out of the hit points. Both are stronger for a bigger share of the maximum, and are left out in Parchment and for anyone who has asked their device for less motion.

After trying it, James found "+5" by the name too easy to miss, because the bar did not change. Temporary hit points now have a number and a bar of their own in the box, out of the most recent amount gained, for as long as any are left. The saved record is version 4, which remembers that amount.

James later asked for a subtle pulse on Parchment for both: a faint red edge for a hit, and a soft gold glow around the hit points for healing.
