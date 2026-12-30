# Changelog

What changed in each version, for developers. People using the app see the notes in `version.js` instead.
The newest version is first, and must match `version` in `version.js`. The checks fail if it doesn't.

Use these headings when they apply: Added, Changed, Fixed, Removed, Security, **Saved data** (any change to what is stored, and how it is upgraded).

## [1.0.0] - 2026-12-29

### Added
- The standard PWA template: a working starter app in plain HTML, CSS and JavaScript.
- Reference versions of `kit.js`, `kit.css`, `working.js` and `working.css`, and the tester checklist.
- `data.js`: saving, upgrades, earlier copies and backup files that protect people's information.
- `optional/idb-store.js`: the same protection for IndexedDB, for apps that need it.
- Checks for syntax, code mistakes, PWA setup and readiness, with unit tests, and browser tests in Chromium at computer and phone sizes.
- Chromium (Chrome and Edge) is the supported browser engine. Firefox and Safari, including iPhones, aren't guaranteed.
- GitHub Actions workflows with read-only permission, issue forms, a pull request checklist and Dependabot.
- `CLAUDE.md`, five Claude skills and documentation.

### Saved data
- The starter app saves its list as shape 3. Shapes 1 and 2 were never published. They are examples of upgrades.
