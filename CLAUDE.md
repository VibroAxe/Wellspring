# Wellspring

Browser-only spell point and sorcery point tracker for a 2024 sorcerer. Read `README.md` for the layout of the repo, then `CONTEXT.md` and `docs/adr/` before changing anything.

- The project is Wellspring. "Sorcerous Wellspring" is the name of the homebrew feat on the explainer page, not of the app.
- British English in all prose and user-facing text.
- The rules live in pure functions outside React; every rule has a unit test against `docs/rules-reference.md`.
- Describe rules in our own words. Never paste rulebook text into the app or the docs.

## Agent skills

### Issue tracker

Issues and specs are markdown files under `.scratch/<feature-slug>/` in this repo. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage roles, recorded as a `Status:` line in each issue file. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
