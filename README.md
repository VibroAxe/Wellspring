# Wellspring

A browser-only tracker for a D&D sorcerer who uses spell points: the 2024 (5.5e) sorcerer combined with the optional Spell Points rule from the 2014 Dungeon Master's Guide. Its homebrew single-pool option is written up as a feat, Sorcerous Wellspring. It tracks spell points and sorcery points, handles conversion between them, and resets on rests.

Status: version 1 is complete. `.scratch/v1/issues/` holds its tickets; the other folders in `.scratch/` hold what may come next.

## Where things are

- `CONTEXT.md`: the project's vocabulary. Use these terms in code, tests and tickets.
- `docs/rules-reference.md`: the tables and rules the app implements.
- `docs/feat-sorcerous-wellspring.md`: draft text for the explainer page, written as a homebrew feat.
- `docs/adr/`: the decisions made so far and why.
- `.scratch/v1/spec.md`: the version 1 spec.
- `.scratch/v1/issues/`: the tickets, one file each, in dependency order.
- `docs/agents/`: how the agent skills find the tracker, labels and domain docs.

## Stack

React, TypeScript, Vite and Vitest, deployed to GitHub Pages by a GitHub Actions workflow. No server and no accounts: everything is stored in the browser.

## Development

Needs Node.js 22.22.2 or later. Install the dependencies once:

```bash
npm install
```

Then each task is one command:

| Task | Command |
|---|---|
| Run locally | `npm run dev` |
| Run the tests | `npm test` |
| Lint and check formatting | `npm run lint` |
| Fix formatting | `npm run format` |
| Type-check and build into `dist/` | `npm run build` |

The tracker is the default view; the explainer is at `#/explainer`.

After one visit the app works offline, and the browser's menu can install it to the home screen. Only a build does this, not `npm run dev`: the service worker is in `pwa/`, and the icons and manifest are in `public/`.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which lints, tests, builds and publishes to GitHub Pages. A failing check stops the deploy. In the repository's settings, under Pages, the source must be set to GitHub Actions once before the first deploy.

The workflow takes the base path from GitHub Pages, so it follows the repository name (`/Wellspring/`), or is `/` on a custom domain. Local builds use `/`.

## Licence

MIT. See `LICENSE`. The explainer page's typefaces, Baskervville SC and Pirata One, are under the SIL Open Font License 1.1.

This is an unofficial fan tool. It describes rules in its own words and does not reproduce rulebook text.
