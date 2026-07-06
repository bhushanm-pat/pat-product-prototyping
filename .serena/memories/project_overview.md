# Chain Offer Mock Project Overview

## Mission

Multi-brand social casino mock sandbox that simulates logged-in SC-mode mobile app and backoffice views inside a demo UI harness.

## Stack

- React 19.2, React Router 7.18, Vite 8.1, TypeScript 6.0 strict
- Tailwind CSS 4.3, CSS custom properties, Motion 12 via `motion/react`
- Zustand 5 with `useShallow`
- Vitest 4.1 with happy-dom, Playwright 1.61
- Package manager: pnpm 10+, Node 24+

## Domains

| Domain     | Path              | Purpose                                                            |
| ---------- | ----------------- | ------------------------------------------------------------------ |
| Demo UI    | `src/demo-ui/`    | Harness controls app/backoffice state, layout, scenarios, controls |
| App        | `src/app/`        | Brand-neutral mobile social casino mock surfaces and simulators    |
| Backoffice | `src/backoffice/` | Retool-style admin mock for gaming, account, and payment surfaces  |

Domain rule: `demo-ui` may import `app` and `backoffice`; `app` and `backoffice` never import `demo-ui` or each other.

## Brand Architecture

Brands are independent baselines registered from `src/app/brands/*/brand.ts`. Current brand folders include Ace, B2, Jackpota, MegaBonanza, PlayFame, and Spindoo. Permanent brand UI differences use brand slots, not feature variants. Visual tokens live under `src/app/styles/tokens/`.

## Documentation Map

Always-loaded agent docs: `CLAUDE.md`, `AGENTS.md`, `docs/architecture.md`, `docs/testing.md`, `docs/meta/styleguide.md`, `docs/frontend.md`, `docs/api.md`, `docs/database.md`.

Human docs start at `README.md` and `docs/README.md`.

On-demand memories:

- `codebase_structure` - folder map and placement details
- `code_style_conventions` - TypeScript, imports, lint, state, CSS conventions
- `brand_architecture` - brands, slots, tokens, feature render ownership
- `component_templates` - React/dialog/store templates
- `test_templates` - Vitest/Playwright templates
- `modern_css_standard` - detailed CSS examples
- `jsdoc_templates` - exported API documentation templates
- `suggested_commands` - commands and environment notes
