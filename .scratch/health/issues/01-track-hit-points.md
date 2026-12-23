# 01: Hit points in the strip

**What to build:** Hit points sit in the strip as another resource, with one-tap buttons for taking damage. With them, a Wellspring mode character can run a whole combat from the strip, and the character sheet below only has to be read. Version 1 ruled out anything beyond point tracking; James has chosen to widen that.

**Blocked by:** `.scratch/innate-sorcery/issues/01`

**Status:** needs-info

- [ ] The character form takes a hit point maximum; a character without one shows no hit points
- [ ] The strip shows current and maximum hit points, with a bar
- [ ] One tap takes 1, 2 or 3 damage; a fourth button takes any amount
- [ ] Hit points can be healed, never above the maximum or below zero
- [ ] A long rest restores them all
- [ ] Each change is logged and can be undone
- [ ] Characters saved before this still load
- [ ] The strip still fits beside a sheet at 264 x 885, 360 x 740 and 720 x 400

## Plan

- **Rules:** hit points are not a pool of points to cast from, so they belong beside `innateSorceryUses` in the state that both modes share, not in `Pool`. Actions: take damage, heal, set maximum.
- **Strip:** `PoolGauge` and `QuickAmounts` in `src/Strip.tsx` take any name, numbers and action, so hit points need no new kind of control apart from the any-amount button. They go in the `resources` row, which wraps.
- **Room:** see the strip heights in the comments. Another row costs 52 px, so a short window may have to choose what to show.
- **Storage:** version 1 is deployed, so saved records need a version 2 and a step that upgrades version 1. This will be the first (ADR 0006).

## Questions

1. Does "3+" mean one button that asks for an amount, beside 1, 2 and 3? That is the assumption above.
2. Are the buttons for damage only, with healing behind the any-amount button?
3. Should temporary hit points be tracked?
4. Should hit points show in Standard mode too, where the strip already has two pools?
5. Anything at zero hit points, such as death saves?

## Comments

Strip heights with Innate Sorcery added, Noto Serif, every spell level castable:

| Window | Standard mode | Wellspring mode |
| --- | --- | --- |
| 264 px wide | 395 px | 340 px |
| 360 px wide | 232 px | 232 px |
| 720 px wide | 124 px | 124 px |
