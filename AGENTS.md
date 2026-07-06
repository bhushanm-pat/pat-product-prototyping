# Chain Offer Mock

## Mission

Multi-brand social casino mock sandbox for logged-in SC-mode mobile app and backoffice experiments inside a demo UI harness.

## Session Init

1. Run `mcp__serena__list_memories` and read task-relevant memories.
2. Read `docs/architecture.md` and `docs/testing.md` when touching code or tests.
3. State project mission in one sentence before beginning work.

## Immutable Rules

- Follow `docs/meta/styleguide.md`; violations are review failures.
- Use theme variables. Never hardcode colors, gradients, or hue-bearing shadows.
- Put brand visual tokens in each brand token file. Keep PlayFame and MegaBonanza token names in parity.
- Keep global CSS neutral: no brand visual values in `src/styles/tailwind.css` or `src/app/styles/tokens/tokens-base.css`.
- Use `useShallow` with Zustand 5 subscriptions.
- Use imports rooted at `@/app/...`, `@/demo-ui/...`, `@/backoffice/...`, or `@/shared/...`.
- Never use relative imports going up more than one level.
- Preserve prototype surfaces: lottery, random reward, questline, chain offer, lobby, home, game page.
- Mock only logged-in SC-mode user views unless user explicitly asks otherwise.
- Default target is mobile mock phone viewport; production viewport media queries do not automatically apply inside the harness.
- Work on `dev` by default. Do not create/switch branches, commit, or push unless explicitly requested.
- Do not start the dev server unless explicitly requested.

## Domain Separation

| Import direction        | Rule      |
| ----------------------- | --------- |
| `demo-ui -> app`        | Allowed   |
| `demo-ui -> backoffice` | Allowed   |
| `app -> demo-ui`        | Forbidden |
| `backoffice -> demo-ui` | Forbidden |
| `app <-> backoffice`    | Forbidden |

## Required Reading

- [docs/architecture.md](docs/architecture.md)
- [docs/testing.md](docs/testing.md)
- [docs/meta/styleguide.md](docs/meta/styleguide.md)
- [docs/frontend.md](docs/frontend.md)
- [docs/api.md](docs/api.md)
- [docs/database.md](docs/database.md)

## Commands

| Task               | Command                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------- |
| Dev server         | `pnpm run dev`; use the URL printed by Portless; do not start unless asked                |
| Dev URL lookup     | `pnpm exec portless get chain-offer-mock` or `pnpm exec portless list`; never guess ports |
| Raw Vite fallback  | `pnpm run dev:app`; only bypass Portless when needed, then read terminal output URL       |
| Typecheck          | `pnpm run typecheck`                                                                      |
| Unit tests         | `pnpm test`                                                                               |
| E2E tests          | `pnpm run test:e2e` (Playwright manages its own isolated Vite server; do not start dev)   |
| Build              | `pnpm run build`                                                                          |
| Lint               | `pnpm run lint`                                                                           |
| Lint CSS           | `pnpm run lint:css`                                                                       |
| Brand token parity | `pnpm run check:brand-tokens`                                                             |
| Retool CSS modules | `pnpm run check:retool-css-modules`                                                       |
| Full validation    | `pnpm run validate`                                                                       |

Package manager: pnpm 10+ with engine-strict. Runtime: Node 24+.

## Stack

React 19.2 + React Router 7.18 + Vite 8.1 + TypeScript 6.0 strict + Tailwind CSS 4.3 + Motion 12 + Zustand 5. Tests: Vitest 4.1 + happy-dom + Playwright 1.61.

Production repos live under `/Volumes/Intenso/repos/`; use `rg` for local recursive search.

## On-Demand Memories

| Need                                    | Serena Memory                                     |
| --------------------------------------- | ------------------------------------------------- |
| Project overview, folder map, placement | `project_overview`, `codebase_structure`          |
| Style, imports, state, lint             | `code_style_conventions`                          |
| Brand slots, tokens                     | `brand_architecture`                              |
| Commands and completion checks          | `suggested_commands`, `task_completion_checklist` |
