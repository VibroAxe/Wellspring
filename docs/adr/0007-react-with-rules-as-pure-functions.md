# React and TypeScript on Vite, with the rules as pure functions outside React

The first plan was a single hand-written HTML file. With two modes, saved characters, settings, an explainer page and undo, the app became state-driven enough that we chose React with TypeScript, built by Vite, tested with Vitest, and published to GitHub Pages by a GitHub Actions workflow. The game rules are not React code: they are pure functions that take a character's state and an action and return the next state. That makes undo a matter of keeping previous states, and lets every rule be unit tested against `docs/rules-reference.md` without rendering anything.

## Consequences

- A build step is required, so deployment must be the Actions workflow, not hand-committed files.
- Pages serves the site under the repository name, so the build's base path must match it.
- Pages cannot rewrite paths, so routing uses the URL hash; the explainer has its own hash address.
