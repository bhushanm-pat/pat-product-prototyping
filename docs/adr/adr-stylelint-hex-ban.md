# ADR: Stylelint Color Enforcement to Prevent AI Color Slop

**Status:** Superseded by `adr-stylelint-validate-integration.md`
**Date:** 2026-03-20 (updated 2026-03-31)
**Context:** Vibecoding project with strict brand separation (PlayFame / MegaBonanza)

## Decision

Add Stylelint with two rules:

1. `color-no-hex` — bans all hex colors in non-token CSS.
2. `declaration-property-value-disallowed-list` — bans hardcoded oklch with non-zero chroma (chromatic colors).

Token files, backoffice, and infrastructure CSS are exempt. The rules run as a separate `lint:css` command, not yet integrated into `validate`.

## Problem

AI coding agents frequently introduce hardcoded brand colors in CSS files. In a multi-brand project, this creates two failure modes:

1. **Brand contamination** — a PlayFame purple hex or oklch appears in shared CSS, breaking MegaBonanza's neutral gray theme.
2. **Token bypass** — the color works today but won't respond to future token changes, creating maintenance debt.

The existing ESLint inline-color guard catches hex colors in JSX `style={}` props, but CSS files had zero enforcement initially. Half the bugs found in the 2026-03-20 album page audit were in `.css` files. After hex enforcement, agents started using `oklch()` with hardcoded chroma to bypass the ban.

## Rule 1: color-no-hex

- **High signal**: every hex in a non-token CSS file is wrong — it should be a `var()` token reference, or `oklch()`/`rgb()` for neutral shadows.
- **Zero false positives**: the ignore list covers the only files that legitimately contain hex.
- **Baseline**: 99 violations at adoption (2026-03-20). Burned down to 0.

## Rule 2: declaration-property-value-disallowed-list (oklch chroma ban)

Regex: `/oklch\(\s*\d[\d.]*%?\s+(?!0[\s,\/)][\d.]/` applied to all CSS properties.

- **Allows**: `oklch(50% 0 0)` (achromatic gray) and `oklch(from var(...) l c h)` (relative color syntax using tokens).
- **Bans**: `oklch(50% 0.15 260)` (hardcoded chromatic color bypassing hex ban).
- **Minimal false positives**: `oklch(X% 0.0 0)` is flagged (write `0` not `0.0`).
- **Baseline**: 164 violations at adoption (2026-03-31). Tracked as tech debt.

## Exemptions

| Path | Reason |
|-|-|
| `src/app/styles/tokens-*.css` | Brand token definitions |
| `src/demo-ui/styles/tokens.css` | Demo-UI design system tokens |
| `src/backoffice/**` | Own theme with Tailwind-style palette |
| `src/styles/tailwind.css` | Tailwind theme placeholders |
| `src/styles/fonts.css` | Font-face declarations |

## Integration Plan

Once both baselines reach zero, add `pnpm run lint:css` to the `validate` pipeline.
