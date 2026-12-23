# 01: Scaffold and deploy pipeline

**What to build:** A React, TypeScript, Vite and Vitest project that builds, has one passing test, and is published to GitHub Pages by a GitHub Actions workflow on every push to main. Visiting the published address shows a placeholder page titled Wellspring, and the explainer's hash address shows a placeholder too.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] The project installs, runs locally, builds and runs its tests with one command each, documented in the README
- [x] Hash-based routing with a tracker view (default) and an explainer view
- [x] The build's base path matches the GitHub repository name (see spec, Further Notes 6)
- [x] A workflow runs tests, builds and deploys to GitHub Pages on push to main, and fails the deploy if tests fail
- [x] An MIT licence file is present (see spec, Further Notes 7)
- [x] Linting and formatting are configured and pass

## Comments

The workflow first ran on the merge of tickets 01 to 10 to main: lint, tests, build and deploy all succeeded. The base path was checked by building with `/Wellspring` and loading both views in Chromium.
