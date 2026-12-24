# 10: Explainer page

**What to build:** The explainer view presents Wellspring mode as a homebrew feat, styled like a rulebook feat entry, followed by the Standard mode exchange rates for comparison. It has its own address so a player can send it to their DM, and is linked from the mode choice and the menu. The draft text is `docs/feat-sorcerous-wellspring.md`.

**Blocked by:** 01

**Status:** resolved

- [x] The page is reachable directly by its hash address and reads sensibly on its own, without the tracker
- [x] It contains the feat text, the comparison table and both exchange rate tables
- [x] Its numbers come from the same tables as the rules module, not a second copy
- [x] All wording is original; no rulebook text is reproduced, and the fan-content notice is shown
- [x] It prints cleanly on one or two pages

## Comments

The "High-level casts" section (ticket 03) and the standard exchange section (ticket 04) are already on the page and in the draft. The rest of the draft is still to be built.

The rest of the page is now built. It prints on two pages, A4 or Letter, dark on white whatever the device setting.

The draft said the feat is more generous in one way, the lossless exchange. It now also tells the DM about a second: sorcery points no longer have a limit of their own.

Changed after James tried the first deploy:

- The feat replaces Font of Magic completely and no longer requires the Spell Points variant, so it now has its own Wellspring and spell cost tables
- "For the DM: playing with the feat" explains the feat in use, with a worked example, before the page covers play without it

At James's request the feat now looks like a page from a rulebook in every look: mottled paper, small capitals over gold rules, a blackletter initial and two columns where there is room. The paper and the flourish are drawn in `src/styles.css`; the two typefaces, Baskervville SC and Pirata One, are under the SIL Open Font License.
