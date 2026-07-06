# Brand Architecture

## Brands Are Baselines

Brands are product baselines. Do not treat MegaBonanza, Jackpota, Spindoo, Ace, or B2 as PlayFame experiments. Brand selection happens through brand definitions and brand slots. The variant system was removed (2026-06-10): there is no variant registry, no feature-flag store, and no runtime feature toggles. Experiments ship as standalone brand-gated prototype surfaces (see `mem:prototype_layer_patterns`).

## Registry

`src/app/brands/_registry.ts` auto-discovers `src/app/brands/*/brand.ts` with `import.meta.glob`. A brand module exports `brand: BrandDefinition` with `features: Partial<Record<FeatureId, boolean>>` (no `preset` field).

```ts
import { getBrand, getAllBrands, getDefaultBrand } from '@/app/brands/_registry'
```

## Brand Slots

Permanent UI differences resolve through `src/app/brands/_slots.ts` and `useBrandSlot(slotId)`, which returns the brand baseline component directly (no variant override layer). Brand slot implementations live under `src/app/brands/{brand}/slots/`. Baseline slot components are lazy wrappers; callers receive a normal component and should not add local Suspense.

## Feature Gates

`src/app/config/features.ts` exports only the `FeatureId` union: `tournament-swimlane`, `loyalty-swimlane`, `creators-swimlane`, `loyalty-feature-section`. A feature either exists for a brand (`brand.features[id] !== false`, read via `useIsFeatureAvailable(featureId)` from `@/app/brands`) or it does not. There is no demo-ui toggle section and no `useFeatureFlagStore`.

## Tokens

Token files live in `src/app/styles/tokens/`.

| File                                                          | Scope                                  | Contents                  |
| ------------------------------------------------------------- | -------------------------------------- | ------------------------- |
| `tokens-base.css`                                             | `[data-app]`                           | Structural tokens only    |
| `tokens-playfame.css`                                         | `[data-app][data-brand="playfame"]`    | PlayFame visual tokens    |
| `tokens-megabonanza.css`                                      | `[data-app][data-brand="megabonanza"]` | MegaBonanza visual tokens |
| `tokens-jackpota.css`, `tokens-spindoo.css`, `tokens-ace.css` | Brand scopes                           | Brand visual tokens       |

PlayFame and MegaBonanza visual token names must stay in exact parity. Run `pnpm run check:brand-tokens` after changing either file.

## Component Split Rule

If visual or structural differences are brand-owned, split components by brand and select them at layout/slot level. Keep shared components only when behavior and structure are identical.
