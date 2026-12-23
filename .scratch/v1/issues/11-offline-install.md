# 11: Offline and install to home screen

**What to build:** After one visit, the app opens and works with no network, and can be installed to a phone's home screen with its own name and icon.

**Blocked by:** 01

**Status:** resolved

- [x] A web app manifest with name, icons and a standalone display mode
- [x] A service worker caches the built assets; the app loads and works offline
- [x] A new deployment replaces the cached version without the player clearing data
- [x] Saved characters are unaffected by an update

## Comments

- The icon is a gold lightning bolt striking a glowing pool, on midnight blue
- The service worker is `pwa/serviceWorker.js`; `pwa/plugin.ts` writes it into the build with a list of the built files and a version made from their contents
- Opening the app online always asks for the newest page, so a deployment shows at once. With no connection, or no answer in 3 seconds, it opens the kept copy
- Checked in Chromium against a local server: install criteria met, offline reload and explainer, an update over an older copy with the character intact, and a slow connection. Not yet installed on a real phone
- Picture-in-picture: Android browsers do not offer it for a page that can be tapped. On a Samsung phone, pop-up view floats the installed app over another
