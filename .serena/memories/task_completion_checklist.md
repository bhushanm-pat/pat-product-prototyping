# Task Completion Checklist

Choose checks based on blast radius. Do not repeat expensive checks that already passed after the relevant change.

## Narrow TS/React change

```bash
pnpm run typecheck
pnpm exec eslint --max-warnings 0 <changed-ts-or-tsx-files>
pnpm test <relevant-test-files>
```

## CSS or theme change

```bash
pnpm run lint:css
pnpm run check:brand-tokens
pnpm test <relevant-test-files>
```

## Backoffice Retool change

```bash
pnpm run typecheck
pnpm run check:retool-css-modules
pnpm exec eslint --max-warnings 0 <changed-ts-or-tsx-files>
pnpm test <relevant-test-files>
```

## Broad/shared change

```bash
pnpm run validate
```

## Review Before Done

- Domain imports respect `demo-ui -> app/backoffice` only.
- Brand visuals use token variables and brand token files, not shared CSS hardcoding.
- PlayFame and MegaBonanza token names stay in parity after token edits.
- Zustand subscriptions use pre-composed `useShallow` hooks.
- Tests assert bug-catching behavior, not existence/defaults.
- Exported components/hooks/public utilities have JSDoc.
- Prototype-only surfaces remain reachable unless user explicitly requested removal.
- No dev server started unless user asked.
