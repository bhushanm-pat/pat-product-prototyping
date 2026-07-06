# Code Style Conventions

## Formatting

Prettier: no semicolons, single quotes, trailing commas, print width 120, two spaces, LF, arrow parens always.

## TypeScript

- Strict mode, `noUncheckedIndexedAccess`, bundler module resolution.
- Prefer discriminated unions, typed records, and helper types over `any`.
- Use `import type` for type-only imports.
- Exported components, hooks, and public utilities need JSDoc. Load `jsdoc_templates` for patterns.

## Imports

```tsx
// Correct: owning module
import { useWalletActions } from '@/app/stores/core/useWalletStore'
import { ProfileSection } from '@/app/components/profile/ProfileSection/ProfileSection'

// Avoid in production source: compatibility barrels
import { useWalletActions } from '@/app/stores'
import { ProfileSection } from '@/app/components/profile'
```

Allowed aliases: `@/app/...`, `@/demo-ui/...`, `@/backoffice/...`, `@/shared/...`. Never import `app` from `demo-ui`, `backoffice` from `app`, or `app` from `backoffice`. Import app stores, profile, game, layout, and livestream code from owning modules rather than exact compatibility barrels.

## Zustand 5

Every store exports pre-composed hooks using `useShallow`.

```ts
export function useFeatureData() {
  return useFeatureStore(useShallow((state) => ({ value: state.value })))
}

export function useFeatureActions() {
  return useFeatureStore(useShallow((state) => ({ setValue: state.setValue, reset: state.reset })))
}
```

Keep a `reset()` action for test cleanup when store state is mutable.

## CSS

- Use theme variables and `var(--token)` references for visuals.
- Use `oklch()` or `color-mix(in oklch, ...)` only in token files or neutral allowed contexts.
- Use logical properties (`margin-inline`, `inset-block`) instead of physical properties.
- Use `clamp()` for fluid sizing and container queries for component layout.
- Put brand visual tokens in `src/app/styles/tokens/tokens-{brand}.css`; put structural tokens in `tokens-base.css`.

## Animation

```tsx
import { m, type Variants } from 'motion/react'
```

Use `<m.div>`, not `framer-motion` imports and not `<motion.div>`.

## Lint Guardrails

- ESLint active rules are errors; warnings are treated as failures via `--max-warnings 0`.
- CSS lint bans hex and hardcoded chromatic `oklch()` outside token exemptions.
- Domain import rules, direct module ownership, max file size, interactive `data-testid`, raw TSX controls/tables, backoffice motion bans, and risky inline styles are enforced in `eslint.config.mjs`.
