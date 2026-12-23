# A slim strip for split-screen, not an embedded character sheet

The wish was to show the tracker above an embedded D&D Beyond character sheet. D&D Beyond refuses to be framed by other sites (reported by its own forum users; not something our page can override), so the layout is built the other way round: the tracker is a slim strip that stays usable in a very short window, intended to sit beside the real sheet in Android split-screen, including on a Galaxy Z Fold. Each character stores a sheet link that opens the sheet in its own window. An embed option exists but is off by default, in case a sheet provider allows framing.

## Considered options

- A browser userscript that injects the tracker into the sheet page: works on desktop, awkward on Android, and ties the project to another site's markup.
