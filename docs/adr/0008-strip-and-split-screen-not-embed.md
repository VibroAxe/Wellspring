# A slim strip for split-screen, not an embedded character sheet

The wish was to show the tracker above an embedded D&D Beyond character sheet. D&D Beyond refuses to be framed by other sites (reported by its own forum users; not something our page can override), so the layout is built the other way round: the tracker is a slim strip that stays usable in a very short window, intended to sit beside the real sheet in Android split-screen, including on a Galaxy Z Fold. Each character stores a sheet link that opens the sheet in its own window. An embed option exists but is off by default, in case a sheet provider allows framing.

## Considered options

- A browser userscript that injects the tracker into the sheet page: works on desktop, awkward on Android, and ties the project to another site's markup.

## Amended after version 1

James found that D&D Beyond does now load in the embed, so the embed is useful, though still off by default. Two limits come from the browser and cannot be overridden by our page:

- **No sign of failure.** The browser fires the same event, and hides the same details, whether the sheet loaded, refused or could not be reached. A warning cannot be shown only when needed, so it is on the character form rather than taking room from every embedded sheet.
- **Logged out.** The browser may withhold a site's cookies when it is embedded in another site. Only the site (through its cookie settings) or the player (through the browser's third-party cookie setting) can change that. James tried the browser setting in Edge on Android and was still logged out of D&D Beyond, so for that site a logged-in sheet needs its own window. The sheet link in its own window is always logged in as usual.
