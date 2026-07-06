# Prototype Features Guide

This file keeps the historical `variants.md` path for compatibility. It documents the current replacement: prototype features are standalone brand-gated surfaces, not variants.

Prototype features are standalone brand-gated surfaces. There is no variant registry, feature-flag store, preset bundle, or runtime toggle layer.

## Placement

| Surface | Path |
|-|-|
| Prototype UI | `src/app/components/{prototype-feature}/` |
| Prototype mock data and support predicates | `src/app/data/prototypes/` |
| Prototype runtime state | `src/app/stores/features/prototypes/` |
| Demo controls | `src/demo-ui/components/sections/PrototypeLabSection.tsx` or `src/demo-ui/components/sections/prototype-lab/` |
| Styles | `src/app/styles/prototypes/{prototype-feature}.css` |

## Brand Gate

Each prototype exports a support predicate from its data module.

```ts
import type { BrandId } from '@/app/brands/_types'
import { isPrototypeTargetBrand } from '@/app/data/prototypes/targetBrands'

export function isMyFeatureSupported(brandId: BrandId): boolean {
  return isPrototypeTargetBrand(brandId)
}
```

Components fail closed on unsupported brands.

```tsx
import { useBrandId } from '@/app/brands'
import { isMyFeatureSupported } from '@/app/data/prototypes/myFeature'

export function MyFeatureCard() {
  const brandId = useBrandId()
  if (!isMyFeatureSupported(brandId)) return null

  return <section>...</section>
}
```

## Brand Features

Use `brand.features` only for persistent brand feature availability such as `tournament-swimlane`, `loyalty-swimlane`, `creators-swimlane`, and `loyalty-feature-section`.

```tsx
import { useIsFeatureAvailable } from '@/app/brands'

export function LobbySection() {
  const hasTournaments = useIsFeatureAvailable('tournament-swimlane')
  return hasTournaments ? <TournamentSwimlane /> : null
}
```

## Brand Slots

Permanent brand-owned UI structure belongs in brand slots, resolved with `useBrandSlot(slotId)`.

```tsx
import { useBrandSlot } from '@/app/brands'

export function LobbyPage() {
  const Lobby = useBrandSlot('lobby')
  return Lobby ? <Lobby /> : null
}
```

## Rules

- Do not add `src/app/variants/`.
- Do not add `useVariant`, `useFeatureEnabled`, `useFeatureFlagStore`, or variant presets.
- Do not model MegaBonanza, Jackpota, Spindoo, or Ace as PlayFame variants.
- Mount prototype surfaces directly from host layouts and guard by support predicate.
- Keep PlayFame baseline unless explicitly targeted.
- Keep demo controls in Prototype Lab, not runtime app stores.
