# 11: Offline and install to home screen

**What to build:** After one visit, the app opens and works with no network, and can be installed to a phone's home screen with its own name and icon.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] A web app manifest with name, icons and a standalone display mode
- [ ] A service worker caches the built assets; the app loads and works offline
- [ ] A new deployment replaces the cached version without the player clearing data
- [ ] Saved characters are unaffected by an update
