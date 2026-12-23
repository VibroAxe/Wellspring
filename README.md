# Wellspring

A browser-only tracker for a D&D sorcerer who uses spell points: the 2024 (5.5e) sorcerer combined with the optional Spell Points rule from the 2014 Dungeon Master's Guide. Its homebrew single-pool option is written up as a feat, Sorcerous Wellspring. It tracks spell points and sorcery points, handles conversion between them, and resets on rests.

Status: specified, not yet built.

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

## Licence

MIT (to be added with the scaffold).

This is an unofficial fan tool. It describes rules in its own words and does not reproduce rulebook text.
