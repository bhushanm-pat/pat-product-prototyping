# Architecture Guide for LLM Coding Agents

**Purpose**: File placement, domain boundaries, render ownership, and creation templates.
**Read This When**: Adding or moving source files, imports, stores, brands, or backoffice pages.
**Stack**: React 19.2 + React Router 7.18 + Vite 8.1 + TypeScript 6.0 + Tailwind CSS 4.3 + Motion 12 + Zustand 5.

## Domain Boundaries

| Domain | Path | Owns |
|-|-|-|
| Demo UI | `src/demo-ui/` | Harness layout, controls, scenarios, preview state |
| App | `src/app/` | Mobile logged-in SC-mode app mock, brands, simulators |
| Backoffice | `src/backoffice/` | Retool-style admin mock, BO data, BO navigation |
| Shared | `src/shared/` | Truly cross-domain utilities with no UI ownership |

## Import Rules

| Direction | Rule |
|-|-|
| `demo-ui -> app` | Allowed |
| `demo-ui -> backoffice` | Allowed |
| `app -> demo-ui` | Forbidden |
| `backoffice -> demo-ui` | Forbidden |
| `app <-> backoffice` | Forbidden |

Use `@/app/...`, `@/demo-ui/...`, `@/backoffice/...`, or `@/shared/...`. Never use relative imports going up more than one level.

## Direct Import Ownership

| Surface | Avoid exact barrel | Import from |
|-|-|-|
| Stores | `@/app/stores` | Owning store module such as `@/app/stores/core/useWalletStore` |
| Profile | `@/app/components/profile` | Owning profile component module |
| Game | `@/app/components/game` | Direct game component module |
| Layout | `@/app/components/layout` | Direct layout component module |
| Livestream | `@/app/components/livestream` | Direct livestream component module |

## Placement Decision Tree

1. Does code control the harness/editor? Put it in `src/demo-ui/`.
2. Does code render logged-in mobile casino app UI? Put it in `src/app/`.
3. Does code render Retool/admin workflows? Put it in `src/backoffice/`.
4. Is it pure and domain-neutral? Put it in `src/shared/`.
5. Is it a temporary experiment? Put it in `src/dev-tools/`.
6. Is it a script? Put browser automation in `scripts/playwright/`; put utility scripts in `scripts/tools/`.

## App Placement

| Creating | Put it in | Name pattern |
|-|-|-|
| Dialog or popup | `src/app/components/dialogs/MyDialog/` | `MyDialog.tsx`, `index.ts` |
| App UI primitive | `src/app/components/ui/MyComponent/` | `MyComponent.tsx`, `index.ts` |
| Shared app atom | `src/app/components/shared/` | `MyAtom.tsx` |
| Page | `src/app/pages/` | `MyPage.tsx` |
| Brand definition | `src/app/brands/{brand}/brand.ts` | export `brand` |
| Brand slot | `src/app/brands/{brand}/slots/` | `{Brand}{Slot}.tsx` |
| Prototype feature | `src/app/components/{feature}/` + `src/app/data/prototypes/` | brand-gated component |
| Feature config | `src/app/config/` | `myFeature.ts` |
| Store | `src/app/stores/{core,features,offers,cards,albums}/` | `useMyStore.ts` |
| Mock data | `src/app/data/` | `myData.ts` or JSON + getter |
| Types | `src/app/types/` or owner module | `myFeature.d.ts` or local type file |
| Simulator | `src/app/{feature}-simulator/` | `types.ts`, stores, utils |
| CSS | `src/app/styles/` | domain/component stylesheet |

## Backoffice Placement

| Creating | Put it in |
|-|-|
| BO page/editor | `src/backoffice/components/pages/` |
| BO account page | `src/backoffice/components/pages/account/` |
| BO payment page | `src/backoffice/components/pages/payment/` |
| BO UI primitive | `src/backoffice/components/ui/` |
| BO store | `src/backoffice/stores/` |
| BO data and types | `src/backoffice/data/` |
| Retool bridge | `src/backoffice/retool/integration/` |

## Tests

| Testing | Put it in |
|-|-|
| Component | `src/tests/components/` |
| Store | `src/tests/stores/` or established owner `__tests__` folder |
| Integration | `src/tests/integration/` |
| E2E | `e2e/` |

## Brand Architecture

Brands are independent baselines. Permanent brand UI differences use brand slots. Experiments ship as standalone prototype surfaces gated to their target brands — there is no variant layer and no runtime feature toggle.

| Path | Contract |
|-|-|
| `src/app/brands/_registry.ts` | Auto-discovers `src/app/brands/*/brand.ts` |
| `src/app/brands/_slots.ts` | Maps typed slot ids to brand baseline components |
| `src/app/config/features.ts` | `FeatureId` union for brand feature gates (`brand.features`) |

## Token Architecture

| File | Scope | Contents |
|-|-|-|
| `src/styles/tailwind.css` | `:root` | Neutral Tailwind placeholders only |
| `src/app/styles/tokens/tokens-base.css` | `[data-app]` | Structural tokens only |
| `src/app/styles/tokens/tokens-playfame.css` | PlayFame brand scope | PlayFame visual tokens |
| `src/app/styles/tokens/tokens-megabonanza.css` | MegaBonanza brand scope | MegaBonanza visual tokens |
| `src/app/styles/tokens/tokens-{brand}.css` | Brand scope | Brand visual tokens |

PlayFame and MegaBonanza visual token names must stay in exact parity. Run `pnpm run check:brand-tokens` after changing either file.

## Feature Rendering

| Surface kind | Render API |
|-|-|
| Permanent brand UI difference | `useBrandSlot(slotId)` |
| Brand-gated feature | `useIsFeatureAvailable(featureId)` |
| Prototype feature | Direct mount + `is<Feature>Supported(brandId)` gate from its data module |

A feature either exists for a brand (`brand.features`) or it does not — there is no runtime on/off toggle.

## Template: Brand Slot

```tsx
// src/app/brands/mybrand/slots/MyBrandPageShell.tsx
import type { ReactNode } from 'react'

interface MyBrandPageShellProps {
  children: ReactNode
}

/** Renders the MyBrand page chrome. */
export function MyBrandPageShell({ children }: MyBrandPageShellProps) {
  return <div className='mybrand-page-shell'>{children}</div>
}
```

Register the slot in the brand slot mapping. Keep callers on `useBrandSlot('page-shell')`.

## Template: Store

```ts
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

interface MyState { value: number }
interface MyActions { setValue: (value: number) => void; reset: () => void }
type MyStore = MyState & MyActions

export const useMyStore = create<MyStore>((set) => ({
  value: 0,
  setValue: (value) => set({ value }),
  reset: () => set({ value: 0 }),
}))

export function useMyData() {
  return useMyStore(useShallow((state) => ({ value: state.value })))
}

export function useMyActions() {
  return useMyStore(useShallow((state) => ({ setValue: state.setValue, reset: state.reset })))
}
```

Import stores from the owning module, not `@/app/stores`.

## Common Mistakes

- **Don't**: Add `app -> demo-ui` imports. **Do**: Move shared logic to `src/shared/` or invert control from Demo UI.
- **Don't**: Model brands as variants. **Do**: add brand slots for permanent differences.
- **Don't**: Put brand colors in `tailwind.css` or `tokens-base.css`. **Do**: use brand token files.
- **Don't**: Reintroduce runtime feature toggles or a variant layer. **Do**: gate by brand (`brand.features`, `is<Feature>Supported`).
- **Don't**: Create root scratch files. **Do**: use `src/dev-tools/`, `scripts/tools/`, or `docs/`.
- **Don't**: Delete prototype surfaces casually. **Do**: preserve logged-in SC-mode app flows.

## On-Demand References

| Detail | Serena Memory |
|-|-|
| Full folder map | `codebase_structure` |
| Brand slots, tokens | `brand_architecture` |
| Demo UI viewport and BO layout contracts | `demo_ui_layout_contracts` |
| Retool BO integration | `backoffice/retool_component_integration` |
| Field translation UI | `backoffice/field_translation_ui` |
