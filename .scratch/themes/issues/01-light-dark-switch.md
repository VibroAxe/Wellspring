# 01: Light and dark switch

**What to build:** A setting in the drawer chooses between following the device, always light and always dark. It helps when the device is in one appearance and the table's lighting suits the other. Not part of version 1.

**Blocked by:** version 1 ticket 09 (`.scratch/v1/issues/`)

**Status:** resolved

- [x] The drawer offers device (the default), light and dark
- [x] The choice applies to the whole app, including the explainer, and is remembered in this browser
- [x] Following the device still responds when the device setting changes
- [x] The page does not flash the wrong appearance as it opens
- [x] The explainer still prints dark on light

## Comments

In the drawer under Look. `index.html` applies it before anything is drawn. James then asked for it to belong to the character: see ticket 02.
