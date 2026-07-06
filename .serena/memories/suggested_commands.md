# Suggested Commands

Package manager: pnpm 10+ with engine-strict. Node 24+ required.

## Development

```bash
pnpm run dev      # Portless dev server; use printed URL or `pnpm exec portless get chain-offer-mock`; do not start unless asked
pnpm run dev:app  # Raw Vite fallback; use terminal output URL
pnpm run preview  # Preview production build
```

## Checks

```bash
pnpm run typecheck                 # TypeScript build config check
pnpm run lint                      # Folder structure + ESLint, warnings fail
pnpm run lint:css                  # Stylelint over src CSS
pnpm test                          # Vitest run
pnpm run test:coverage             # Vitest coverage
pnpm run test:e2e                  # Playwright manages isolated Vite via playwright.config.ts
pnpm run build                     # Production build
pnpm run check:brand-tokens        # PlayFame/MegaBonanza token parity
pnpm run check:retool-css-modules  # Generated Retool CSS module types are current
pnpm run check:bundle              # Bundle size budget
pnpm run validate                  # Full validation pipeline
```

## Focused Runs

```bash
pnpm test src/tests/stores/useWalletStore.test.ts
pnpm run test:e2e -- e2e/dialogs.spec.ts
pnpm exec eslint --max-warnings 0 src/app/components/path/File.tsx
pnpm exec stylelint 'src/app/styles/**/*.css' --max-warnings 0
```

## Generators

```bash
pnpm run generate:retool-css-modules
pnpm run generate-favicons
```

## Environment Notes

- Vite alias `@/*` maps to `src/*`.
- `@tryretool/custom-component-support` aliases to local Retool runtime.
- Unit tests use happy-dom and `src/tests/setup.ts`.
- E2E tests use Playwright Chromium and never reuse an existing server.
- Manual browser checks use Portless output, not guessed numeric ports.
