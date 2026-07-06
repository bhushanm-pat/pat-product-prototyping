# Chain Offer Mock

This is a local prototype workspace for social-casino app and backoffice ideas.

It is not a production app. It has no backend. Data lives in local TypeScript/JSON files, and the UI runs in a browser through Vite.

## What You Can Use It For

- Open the mobile app mock for PlayFame, MegaBonanza, Jackpota, Spindoo, Ace, and B2.
- Switch brands, phone sizes, scenarios, and app/backoffice views in the demo harness.
- Try prototype ideas for offers, questlines, random rewards, lottery, lobby, home, shop, profile, game page, and backoffice tools.
- Ask an AI coding agent to change or add prototype screens, then run the checks before sharing.

## Requirements

- Node.js 24 or newer
- pnpm 10 or newer

If you do not have pnpm:

```bash
npm install -g pnpm@10
```

## First Setup

Run this once after cloning the project:

```bash
pnpm install
```

## Run The Mock

```bash
pnpm run dev
```

The terminal prints the local URL. Open that URL in your browser.

If you lose the URL:

```bash
pnpm exec portless get chain-offer-mock
```

Do not guess a port number. Portless manages the URL.

## Day-To-Day Commands

| Task                     | Command                                   |
| ------------------------ | ----------------------------------------- |
| Start the mock           | `pnpm run dev`                            |
| Find the current dev URL | `pnpm exec portless get chain-offer-mock` |
| Check TypeScript         | `pnpm run typecheck`                      |
| Run unit tests           | `pnpm test`                               |
| Run browser tests        | `pnpm run test:e2e`                       |
| Lint code                | `pnpm run lint`                           |
| Lint CSS                 | `pnpm run lint:css`                       |
| Format files             | `pnpm run format`                         |
| Build                    | `pnpm run build`                          |
| Run all main checks      | `pnpm run validate`                       |

## Vibecoding Prototype Changes

Use the project with an AI coding agent by being specific about the prototype you want.

Good prompt shape:

```text
Add a mobile prototype for [idea].
Target brand: [brand].
Entry point: [home/lobby/shop/game page/backoffice].
User flow: [what the user taps and sees].
States: [empty/loading/success/error/expired/etc].
Use existing tokens and styles. Keep it inside the mock harness.
Run focused checks when done.
```

Useful details to include:

- Which brand or brands should show the prototype.
- Which existing screen should contain the entry point.
- What data can be fake and what should match production-like behavior.
- Any screenshots, sketches, copy, rewards, prices, timing, or rules.
- Whether the result should be app-only, backoffice-only, or both.

Before sharing a prototype, ask the agent to run:

```bash
pnpm run validate
```

For a quick local check during early iteration, this is usually enough:

```bash
pnpm run typecheck
pnpm run lint
pnpm test
```

## Where Things Live

| Area                                    | Path                    |
| --------------------------------------- | ----------------------- |
| Mobile app mock                         | `src/app/`              |
| Brand definitions and brand-specific UI | `src/app/brands/`       |
| Demo harness controls                   | `src/demo-ui/`          |
| Backoffice mock                         | `src/backoffice/`       |
| Shared utilities                        | `src/shared/`           |
| Tests                                   | `src/tests/` and `e2e/` |
| Current docs                            | `docs/README.md`        |

## Rules That Matter

- Use existing theme tokens. Do not hardcode brand colors.
- Keep app, backoffice, and demo harness code separated.
- Prototype mobile screens for the mock phone viewport, not desktop browser width.
- Preserve the existing prototype surfaces unless the task explicitly removes them.
- This repo is for logged-in SC-mode mock views by default.
- Do not add real backend calls unless the task explicitly asks for them.

## More Documentation

- `docs/`.
- Agents should follow `AGENTS.md`.
- Claude should follow `CLAUDE.md`.
