---
name: unified-ui
description: Apply the shared compact business UI standard when creating or revising web, mobile web, or mini program interfaces.
metadata:
  short-description: Apply shared interface rules
---

# Unified UI

Use the project's pinned UI Standard version and existing app design tokens. For new projects, identify the framework and install the matching adapter from the shared library; for existing projects, inspect local conventions and migrate incrementally.

- Assign text by semantic role across the ten font tiers. Standard size preserves the project's intended tier; large size adds 1px per tier. Keep weights 400, 600, and 700 for the main roles; use 500/650 only where the project's established semantic roles justify them.
- Compute single-line control minimum height as `font size × 2 + 4px` and ordinary table row minimum as `font size × 2 + 6px`. Group neighboring controls at one tier and let multiline content grow.
- Use the selected line-height multiplier (1.2, 1.3, or 1.5); keep longer explanations comfortably readable. Preserve justified icon, chart, print, and third-party component exceptions with a nearby `ui-standard-exempt` note.
- Use the standard spacing and semantic state colors. Keep focus visible, errors beside fields, and long content reachable on narrow screens.
- If the app offers display preferences, save them locally by stable account identity and apply them consistently to mounted and cached pages. Recover each invalid preference independently and keep the current session usable if storage fails.
- Run `node <ui-standard-library>/scripts/scan-styles.mjs <project-root>` for an initial inventory. For a migrated legacy project, save that report as a baseline and run `--baseline <report.json> --strict` to block new violations. Verify rendered group heights and narrow/wide layouts in the app's real component library.
- Pin the shared library version in project docs. Keep generated styles in the project so builds do not depend on a personal absolute path.

See the shared library's `docs/standard.md` and `docs/integration.md` for token meanings and version upgrade/rollback details.
