# yomi-sdk-typescript

## Changelog

`CHANGELOG.md` records what changed in each release. Keep it current while working:

- **Every change a developer using the SDK can notice** gets an entry under `## [Unreleased]`,
  **in the same commit** as the change. Not for tests, refactoring, CI, tooling or internal docs.
- **Sections**, in this order, only when they have entries: `### New Features`,
  `### Changes & Improvements`, `### Bug Fixes`, `### Security`. With more than a few entries in a
  section, group them under `#### <topic>` (package or folder).
- **One entry** = `- **One-line summary.** One or two sentences for developers: what changes and
  which API (function, type, field) it touches.` Bug fixes start with "Fixed".
- **Breaking:** in bold at the start of the entry for an incompatible API or behaviour change,
  saying what a caller must change. Deprecations say what to use instead.
- **One line per entry**, not hard-wrapped: a GitHub release description shows line breaks.
- **Update, don't stack:** a later change to something still under `[Unreleased]` edits that
  entry; a fix of something new in this release is not a separate bug fix.
- **Tagging a release:** rename `[Unreleased]` to `[X.Y.Z] - YYYY-MM-DD` and add a new empty
  `## [Unreleased]` above it, in the same commit as the tag. Never edit the section of a
  released version.

## User documentation

The user documentation lives in its own repo, `../docs` (shown on yomi.watch/docs). When a change
makes it wrong or incomplete, update it as part of the same work: a renamed button, menu item or
page, a setting that is added, moved or removed, a changed message in the log or the admin
screen, new or changed behavior a user can notice.

- **Names:** use the exact English labels the UI shows, and follow `../docs/readme.md`
  (structure, anchors, style).
- **Already released** (also text that is wrong today): commit on the oldest docs branch it
  applies to (now `0.x`), then merge that branch upwards into `main`.
- **Not released yet** (still under `[Unreleased]`): commit on `main` of the docs only; it goes
  live with the release.
- Not needed for internal changes (tests, refactoring, CI, tooling, developer docs).
