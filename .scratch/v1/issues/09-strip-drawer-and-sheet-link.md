# 09: Strip, drawer and sheet link

**What to build:** The tracker is laid out for the table. A slim, always-visible strip holds the pool numbers, the cast buttons, undo and a menu button. Everything else lives in a drawer. The layout works on a phone and in a short split-screen window on a Galaxy Z Fold. A button opens the character's sheet link; an optional embed, off by default, shows the sheet below the strip.

**Blocked by:** 07, 08

**Status:** resolved

- [x] The strip shows pools, spend buttons, cast buttons, undo and menu, and nothing else
- [x] The drawer holds rests, fund and burn, adjust, Innate Sorcery, the log, character switching and settings
- [x] Usable at 360 px wide, and in a window around 300 px tall without the strip scrolling out of reach
- [x] Tap targets are comfortably large and do not shift as numbers change
- [x] The sheet link opens in a new window
- [x] With the embed option on, the sheet link is framed below the strip, with a clear message that some sites refuse to be embedded
- [x] Light and dark appearance follow the device setting

## Comments

Decided with James:

- The strip also carries the quick spend buttons (1, 2 and 3), in both modes, so that Metamagic is one tap. In Standard mode they take sorcery points.
- The look is Parchment, following the device's light or dark setting. All its colours and type are variables at the top of `src/styles.css`.

In a window under 480 px tall, an open drawer reduces the strip to its top row (pools, undo and menu), because the full strip would leave the drawer almost no room. Closing the drawer brings the rest back.

The drawer starts open in a window at least 600 px tall, unless the sheet is embedded.

Checked in Chromium at 360 x 740, 360 x 300, 720 x 400, 840 x 740 and 1280 x 800: no sideways scrolling, every button at least 44 px, no button moves as numbers change, and the strip stays at the top while the drawer scrolls. Not yet tried on a real Galaxy Z Fold.

Changed after James tried the first deploy: the look is now Upwelling, with lightning striking down behind the drawer, and sparks and a glow rising from below. Each bolt is generated afresh (`src/lightning.ts`) and grows down before it flashes: once as the page loads, then for each cast, quick spend and fund, harder for higher levels. From 5th level it forks far more; 7th and 8th bring down two bolts in quick succession, and 9th three. When the device asks for reduced motion, only a still glow remains. The backdrop is not drawn while an embedded sheet covers it. Parchment is kept for the themes tickets.

Changed after James tried it on the Z Fold, side by side with another app, where the window is about 264 px wide: under 340 px the pools stack with undo and menu beside them, and cast, fund and burn buttons go three to a row. Checked down to 240 px with Noto Serif, the font Android uses, which is wider than the one used for the earlier checks.
