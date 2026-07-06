# ADR: Stylelint Must Run in Full Validation

**Status:** Accepted
**Date:** 2026-07-06
**Supersedes:** `adr-stylelint-hex-ban.md`
**Context:** Vibecoding project with strict brand separation and enforced CSS token rules

## Decision

`pnpm run validate` must include `pnpm run lint:css`.

`lint:css` remains available as a focused command for CSS-only changes, but full validation must fail when Stylelint detects hardcoded hex colors or hardcoded chromatic `oklch()` values outside configured token exemptions.

## Problem

The earlier Stylelint ADR adopted CSS color enforcement but treated `lint:css` as a separate command pending baseline cleanup. That transition is complete: `package.json` now runs `lint:css` inside `validate`.

Keeping the old integration plan as the active decision creates contradictory agent guidance. Agents need one binary rule: broad validation includes CSS lint.

## Rules

1. Keep `pnpm run lint:css` in the `validate` script.
2. Do not remove `lint:css` from `validate` to shorten local feedback loops; run focused commands instead.
3. Keep Stylelint rules at error severity.
4. Update token exemptions only when the file legitimately owns raw token values.

## Consequences

- Broad validation catches brand-color leaks in CSS, not only TypeScript/TSX issues.
- CSS-only work can still run `pnpm run lint:css` directly.
- The old ADR remains as historical context for why the rules exist, but its deferred integration plan is superseded.
