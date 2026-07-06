# Style Guide for LLM Coding Agents

**Purpose**: Immutable review rules for source changes.
**Read This When**: Editing TypeScript, TSX, CSS, imports, stores, or public APIs.
**Stack**: TypeScript strict + Tailwind CSS 4 + Motion + Zustand 5.

## CSS Rules

| Forbidden | Required |
|-|-|
| Hardcoded brand colors, gradients, hue-bearing shadows | `var(--token)` from brand token files |
| Brand visuals in `src/styles/tailwind.css` | Neutral placeholders only |
| Brand visuals in `tokens-base.css` | Structural tokens only |
| Missing PlayFame/MegaBonanza token parity | Define same token name in both files |
| Hex/RGB/HSL design colors | `oklch()` or `color-mix(in oklch, ...)` in allowed token contexts |
| Viewport media queries for component layout | Container queries |
| Media queries for fluid type/spacing | `clamp()`, `min()`, `max()` |
| Physical CSS properties | Logical properties |
| JS for parent-state styling | `:has()` where CSS can express it |

Allowed media query uses: major layout restructuring, print, user preferences, and `@supports`.

## Token Files

| File | Allowed content |
|-|-|
| `src/styles/tailwind.css` | Global Tailwind setup and neutral placeholders |
| `src/app/styles/tokens/tokens-base.css` | Spacing, sizing, z-index, transition, structural values |
| `src/app/styles/tokens/tokens-playfame.css` | PlayFame visuals |
| `src/app/styles/tokens/tokens-megabonanza.css` | MegaBonanza visuals |
| `src/app/styles/tokens/tokens-{brand}.css` | Other brand visuals |

Run `pnpm run check:brand-tokens` after editing PlayFame or MegaBonanza tokens.

## Imports

```tsx
// Correct: domain alias and owning module
import { useWalletActions } from '@/app/stores/core/useWalletStore'
import { ProfileSection } from '@/app/components/profile/ProfileSection/ProfileSection'

// Avoid in production source: compatibility barrels
import { useWalletActions } from '@/app/stores'
import { ProfileSection } from '@/app/components/profile'
```

Use `@/app/...`, `@/demo-ui/...`, `@/backoffice/...`, or `@/shared/...`. Never use relative imports going up more than one level.

Import app stores, profile, game, layout, and livestream code from owning modules, not exact compatibility barrels. Backoffice code must not import `motion` or `framer-motion`.

## Animation

```tsx
import { m, AnimatePresence, type Variants } from 'motion/react'
```

Use `<m.div>`. Do not import `framer-motion` or render `<motion.div>`.

## Zustand

- Export pre-composed selector hooks from every store.
- Wrap object selectors with `useShallow`.
- Import stores from owning modules, not compatibility barrels.
- Include `reset()` for mutable stores that need test cleanup.

## JSDoc

Exported components, hooks, and public utilities require JSDoc with `@param`, `@returns`, and meaningful `@example` when usage is not obvious. Keep internal comments sparse and useful.

## Lint Rules

- ESLint rules are errors, never warnings.
- `pnpm run lint` uses `--max-warnings 0`.
- Stylelint bans hex and hardcoded chromatic `oklch()` outside configured token exemptions.
- Interactive mock controls need stable `data-testid` values.
- Raw TSX controls/tables and risky inline style keys are restricted in app/demo-ui/backoffice source.

## Common Mistakes

- **Don't**: Put a brand color in shared CSS. **Do**: add a token to each brand file.
- **Don't**: Use `@/app/stores` in production source. **Do**: import the owning store module.
- **Don't**: Use `left`, `right`, `margin-left`. **Do**: use logical properties.
- **Don't**: Add brand conditionals inside shared components. **Do**: split brand-owned components and wire them via slots.
- **Don't**: Add decorative JSDoc. **Do**: document exported behavior and examples.

## On-Demand References

| Detail | Serena Memory |
|-|-|
| Detailed CSS examples | `modern_css_standard` |
| TypeScript, imports, lint, Zustand | `code_style_conventions` |
| JSDoc templates | `jsdoc_templates` |
| Store barrel ownership | `store_import_ownership` |
| Profile barrel ownership | `profile_import_ownership` |
| Brand slots and token architecture | `brand_architecture` |
