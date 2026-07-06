# Local Runtime Notes

Use this when `README.md` is not enough. The canonical command list for agents stays in `CLAUDE.md` and `AGENTS.md`.

## Requirements

| Tool | Version |
| --- | --- |
| Node.js | 24 or newer |
| pnpm | 10 or newer |

Install dependencies once:

```bash
pnpm install
```

## Dev Server

```bash
pnpm run dev
```

Use the URL printed by Portless. Do not guess numeric ports.

If the terminal output is gone:

```bash
pnpm exec portless get chain-offer-mock
pnpm exec portless list
```

If Portless is unavailable, use raw Vite and open the URL printed by Vite:

```bash
pnpm run dev:app
```

Useful Portless maintenance commands:

```bash
pnpm exec portless trust
pnpm exec portless clean
```

## Build And Preview

```bash
pnpm run build
pnpm run preview
```

`build` writes to `dist/`. `preview` serves that built output locally.

## Tests

```bash
pnpm test
pnpm run test:e2e
```

Playwright starts its own isolated Vite server at `127.0.0.1:3333` by default. Do not start `pnpm run dev` for E2E tests.

Install Playwright browsers once if your machine does not have them:

```bash
pnpm exec playwright install
```

## Validation

```bash
pnpm run typecheck
pnpm run lint
pnpm run lint:css
pnpm run validate
```

Use `pnpm run validate` before sharing a prototype or asking for review. Use focused commands while iterating.
