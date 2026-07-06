# Multi-Brand Architecture Plan

**Status**: Superseded. This historical plan describes the removed variant/preset direction. Current implementation guidance lives in `docs/architecture.md`, `docs/frontend.md`, `docs/variants.md`, and `mem:brand_architecture`: brands are baselines resolved through brand definitions, brand slots, brand feature gates, and prototype support predicates.

## Overview

Extend the mock sandbox to support multiple brands (PlayFame, MegaBonanza, and future brands). Brands share the same backoffice, backend, and data layer but differ in:

1. **Theme** — colors, fonts, border radii, spacing, gradients
2. **Feature availability** — not all brands have all features (e.g. MegaBonanza has no tournaments)
3. **Component implementations** — some features have completely different UIs per brand (e.g. loyalty system)

**Design principle**: A brand is a composition of Theme + Feature Gates + Variant Preset. This reuses the existing variant system rather than duplicating the `src/playfame/` tree per brand.

---

## Current State

### What already exists

| System | Location | What it does |
|-|-|-|
| Variant registry | `variants/_registry.ts` | Auto-discovers component variants via `import.meta.glob` |
| Feature definitions | `config/features.ts` | Declares every swappable feature slot with `allowOff` |
| Presets | `variants/_presets.ts` | Bundles of variant selections applied at once |
| Design tokens | `styles/tokens.css` | ~787 lines of CSS variables scoped to `[data-playfame]` |
| Component styling | `styles/index.css` | All component styles import from token layer |
| Demo-ui harness | `src/demo-ui/` | Inspector/editor with accent switcher, variant controls |

### What needs to change

| Gap | Solution |
|-|-|
| Theme is hardcoded to PlayFame | Extract brand-specific tokens, load per brand |
| No concept of "brand" | Brand definition type + registry + context provider |
| No feature gating | Brand-level feature availability map |
| No brand-specific variants | Brand variants as folders in existing variant system |
| No brand switcher in harness | Dropdown in demo-ui toolbar |
| Logo/assets are PlayFame only | Per-brand asset directories |

---

## Architecture

### Brand Definition

```typescript
// src/playfame/brands/_types.ts

interface BrandDefinition {
  /** Unique brand identifier */
  id: BrandId

  /** Display name for UI */
  label: string

  /** Path to logo image */
  logo: string

  /** CSS class or data attribute value for theme scoping */
  themeClass: string

  /**
   * Feature availability map.
   * - true or omitted = feature available (use variant from preset or 'original')
   * - false = feature does not exist in this brand (renders nothing)
   */
  features: Partial<Record<FeatureId, boolean>>

  /**
   * Default variant selections for this brand.
   * Maps feature IDs to variant IDs.
   * Features not listed here use 'original'.
   */
  preset: Record<string, VariantId>

  /** Optional description */
  description?: string
}
```

### Theme Architecture

Each brand provides its own CSS token file that overrides the base tokens when active. The scoping mechanism uses data attributes:

```
[data-playfame]                     → base structural styles (shared)
[data-playfame][data-brand="playfame"]     → PlayFame color/font tokens
[data-playfame][data-brand="megabonanza"]  → MegaBonanza color/font tokens
```

**Key insight**: Structural CSS (layouts, positioning, sizing) stays in the shared component stylesheets. Only visual tokens (colors, fonts, radii, gradients, shadows) are overridden per brand. This means a new brand does NOT need to duplicate 787 lines — only the tokens that differ.

### Token Organization

```
src/playfame/styles/
  tokens.css              → rename to tokens-base.css (structural tokens only)
  tokens-playfame.css     → PlayFame visual tokens (extracted from current tokens.css)
  tokens-megabonanza.css  → MegaBonanza visual tokens (overrides only)
  index.css               → imports base + all brand token files
```

Token categories and their brand-sensitivity:

| Category | Brand-specific? | Examples |
|-|-|-|
| Color scales | YES | `--color-base-*`, `--color-accent-*` |
| Brand accent colors | YES | `--color-accent-primary`, `--color-accent-secondary` |
| Currency colors | YES | `--color-gc`, `--color-sc` |
| Gradients | YES | `--gradient-cta`, `--gradient-header` |
| Fonts | YES | `--font-display`, `--font-body` |
| Border radii | PARTIAL | Some brands may use rounder/sharper corners |
| Spacing | NO | `--spacing-*` stay shared |
| Z-index | NO | `--z-*` stay shared |
| Transitions | NO | `--duration-*`, `--ease-*` stay shared |
| Layout dimensions | NO | `--tile-*`, `--header-*`, `--sidebar-*` stay shared |

### Feature Gating

The existing feature system has `allowOff: boolean` on each feature definition. Brand-level gating works differently — it's not "user can turn this off" but "this feature doesn't exist in this brand."

Two implementation options:

**Option A — Gate at the feature slot level** (recommended)

The `FeatureSlot` component (which resolves and renders the active variant) checks the active brand's feature map. If `brand.features[featureId] === false`, it renders `null`. This is a single check in one place.

**Option B — Gate in each integration point**

Each place that renders a feature (lobby swimlane, nav item, dialog trigger) checks brand features individually. More granular control but more scattered logic.

**Recommendation**: Option A for the default behavior, with Option B available for cases where the integration point itself needs brand-aware logic (e.g. a nav item that should show a "coming soon" badge instead of hiding completely).

### Component Variant Strategy

Features fall into three buckets per brand:

| Bucket | Description | Implementation |
|-|-|-|
| **Shared** | Same UI, theme handles differences | No variant needed — CSS tokens do the work |
| **Partially different** | Same structure, different sections or layouts | Brand variant that imports/reuses shared sub-components |
| **Fully different** | Completely different UI | Brand variant with its own component tree |

Each brand-specific component is registered as a variant in the existing system:

```
src/playfame/variants/
  loyalty-dialog/
    megabonanza-loyalty/           ← fully different loyalty UI
      MegaBonanzaLoyalty.tsx
      MegaBonanzaLoyalty.css
      index.ts                     ← exports VariantDefinition
  lobby/
    megabonanza-lobby/             ← partially different lobby
      index.ts
```

The brand's `preset` field then maps: `{ 'loyalty-dialog': 'megabonanza-loyalty', 'lobby': 'megabonanza-lobby' }`.

---

## Folder Structure

```
src/playfame/
  brands/
    _types.ts                        # BrandDefinition, BrandId types
    _registry.ts                     # Brand registry, getBrand(), getAllBrands()
    _context.ts                      # BrandContext, useBrand() hook
    BrandProvider.tsx                # Context provider, applies data-brand attribute
    playfame/
      brand.ts                       # PlayFame brand definition
      logo.svg                       # PlayFame logo
    megabonanza/
      brand.ts                       # MegaBonanza brand definition
      logo.svg                       # MegaBonanza logo

  styles/
    tokens-base.css                  # Structural tokens (spacing, z-index, layout dims)
    tokens-playfame.css              # PlayFame visual tokens
    tokens-megabonanza.css           # MegaBonanza visual tokens (overrides only)
    index.css                        # Imports base + all brand tokens + component styles

  variants/
    loyalty-dialog/
      megabonanza-loyalty/           # Brand-specific loyalty UI
    lobby/
      megabonanza-lobby/             # Brand-specific lobby (if needed)
    ... (add per feature as needed)
```

### What moves, what stays

| Current location | Action | New location |
|-|-|-|
| `styles/tokens.css` (all tokens) | Split | `styles/tokens-base.css` + `styles/tokens-playfame.css` |
| PlayFame-specific colors in `tokens.css` | Move | `styles/tokens-playfame.css` |
| Component CSS (e.g. `header.css`) | Stay | Same location (uses token vars, theme-agnostic) |
| `config/features.ts` | Extend | Add feature gating check via brand context |
| `variants/_presets.ts` | Extend | Brand presets auto-generated from brand definitions |
| Logo in `public/` | Per-brand | `brands/playfame/logo.svg`, `brands/megabonanza/logo.svg` |

---

## Implementation Phases

### Phase 1 — Brand Infrastructure (no visual changes)

**Goal**: Set up the brand system so that PlayFame continues to work exactly as before, but through the new brand abstraction. Zero visual regressions.

#### 1.1 Brand types and registry

**Files to create**:
- `src/playfame/brands/_types.ts` — `BrandDefinition`, `BrandId` types
- `src/playfame/brands/_registry.ts` — brand registry with `getBrand()`, `getAllBrands()`, `getDefaultBrand()`

The registry uses `import.meta.glob` (same pattern as variant registry) to auto-discover brand definitions:

```typescript
const brandModules = import.meta.glob<BrandModule>('./*/brand.ts', { eager: true })
```

#### 1.2 PlayFame brand definition

**File to create**: `src/playfame/brands/playfame/brand.ts`

```typescript
export const brand: BrandDefinition = {
  id: 'playfame',
  label: 'PlayFame',
  logo: '/assets/images/playfame-logo.png',
  themeClass: 'playfame',
  features: {},        // all features available (empty = no restrictions)
  preset: {},          // all features use 'original' (empty = no overrides)
}
```

#### 1.3 Brand context and provider

**Files to create**:
- `src/playfame/brands/_context.ts` — `BrandContext`, `useBrand()` hook
- `src/playfame/brands/BrandProvider.tsx` — context provider

The `BrandProvider`:
1. Sets `data-brand` attribute on the `[data-playfame]` container
2. On brand change, applies the brand's preset to the variant store
3. Provides `useBrand()` hook for components that need brand-aware logic

#### 1.4 Split token files

**Actions**:
1. Identify which tokens in `tokens.css` are structural (shared) vs visual (brand-specific)
2. Create `tokens-base.css` with structural tokens
3. Create `tokens-playfame.css` with PlayFame visual tokens scoped to `[data-brand="playfame"]`
4. Update `index.css` imports

**Critical constraint**: The split must produce identical rendering. Run visual diff tests before/after.

#### 1.5 Wire BrandProvider into app shell

**File to modify**: `src/main.tsx`

Wrap `PlayFameContainer` with `BrandProvider`:

```tsx
<BrandProvider>
  <PlayFameContainer>
    <AppRouter />
  </PlayFameContainer>
</BrandProvider>
```

#### 1.6 Feature gating

**File to modify**: The component/hook that resolves which variant to render for a feature slot.

Add a check: if the active brand's `features` map has `featureId: false`, render null instead of loading any variant.

#### 1.7 Brand switcher in demo-ui

**File to create**: Brand selector component in demo-ui toolbar.

A dropdown that:
1. Lists all registered brands
2. On change: updates brand context → applies theme → applies variant preset
3. Shows current brand name + logo

**File to modify**: The demo-ui editor/toolbar layout to include the brand switcher.

**Verification**: After Phase 1, switching brands in the dropdown should apply the PlayFame brand (the only one), and everything renders identically to before.

---

### Phase 2 — First Brand: MegaBonanza

**Goal**: Add MegaBonanza as a second brand with its own theme and at least one brand-specific feature UI.

#### 2.1 MegaBonanza theme tokens

**File to create**: `src/playfame/styles/tokens-megabonanza.css`

Scoped to `[data-playfame][data-brand="megabonanza"]`, overrides only the visual tokens that differ:
- Color palette (the purple base → whatever MegaBonanza uses)
- Brand accent colors
- Fonts (if different)
- Gradients
- Border radii (if the brand has a different corner style)

**Note**: We need MegaBonanza's actual design specs/colors to fill this in. The file should be created with placeholder values initially and refined with real brand assets.

#### 2.2 MegaBonanza brand definition

**File to create**: `src/playfame/brands/megabonanza/brand.ts`

```typescript
export const brand: BrandDefinition = {
  id: 'megabonanza',
  label: 'MegaBonanza',
  logo: '/assets/images/megabonanza-logo.png',
  themeClass: 'megabonanza',
  features: {
    // Features that don't exist in MegaBonanza
    'tournament-swimlane': false,
    // ... other disabled features
  },
  preset: {
    // Features with brand-specific UIs
    'loyalty-dialog': 'megabonanza-loyalty',
    // ... other brand-specific variants
  },
}
```

#### 2.3 MegaBonanza loyalty variant

**Files to create**:
```
src/playfame/variants/loyalty-dialog/megabonanza-loyalty/
  MegaBonanzaLoyalty.tsx
  MegaBonanzaLoyalty.css        (if needs own styles beyond token overrides)
  index.ts                      (exports VariantDefinition)
```

This is a fully different loyalty UI that:
- Registers itself as a variant of the `loyalty-dialog` feature
- Has its own component tree, layout, and interaction patterns
- Uses the MegaBonanza theme tokens for colors/fonts
- Connects to the same loyalty store (shared backend)

#### 2.4 MegaBonanza logo and assets

**Files to create**:
- `public/assets/images/megabonanza-logo.png` (or SVG)
- Any MegaBonanza-specific imagery

#### 2.5 Verification

1. Brand switcher shows both PlayFame and MegaBonanza
2. Switching to MegaBonanza applies the new color theme
3. Tournament features are hidden (feature gate working)
4. Loyalty dialog shows the MegaBonanza variant
5. All shared features (shop, games, profile) render correctly with new theme
6. Switching back to PlayFame restores everything

---

### Phase 3 — Brand-Specific Variants (incremental)

Add brand-specific UIs one feature at a time. Each is an isolated task:

1. Create variant folder under the feature in `variants/`
2. Build the brand-specific component
3. Add the variant ID to the brand's `preset` in its `brand.ts`
4. The variant auto-discovers via `import.meta.glob` — no registry changes needed

Potential MegaBonanza variants to build (prioritize based on design specs):
- Lobby layout
- Header
- Bottom navigation
- Shop page
- Profile page
- Any dialogs with brand-specific UX

### Phase 4 — Additional Brands

Adding a third brand follows the same pattern:
1. Create `brands/newbrand/brand.ts` with definition
2. Create `styles/tokens-newbrand.css` with theme overrides
3. Add brand-specific variants as needed
4. Brand auto-discovers via registry — no infrastructure changes

---

## Key Design Decisions

### Why not a separate app directory per brand?

Creating `src/megabonanza/` parallel to `src/playfame/` would mean:
- Duplicating all shared components (header, shop, games, lobby)
- Maintaining two copies of every shared feature
- Divergence over time as fixes go into one but not the other
- Much larger codebase

The variant-based approach means shared code stays in one place and only differences are expressed as variants.

### Why CSS data attributes, not separate CSS bundles?

Using `[data-brand="megabonanza"]` selectors in the same CSS:
- Enables instant brand switching in the demo-ui harness (no page reload)
- Keeps all brand tokens visible for comparison
- Works with hot module replacement during development
- Small CSS overhead (most tokens are shared, only overrides are duplicated)

Trade-off: All brand CSS loads regardless of active brand. Acceptable for a mock sandbox. In production, brands would be separate builds.

### Why extend presets, not create a separate system?

The brand's variant selections are functionally identical to a preset. By reusing the preset system:
- The demo-ui variant inspector continues to work
- Users can override individual feature variants while staying in a brand
- The `isModified` flag correctly shows when a brand's defaults are overridden

---

## Token Split Guide

The current `tokens.css` (787 lines) splits into:

### tokens-base.css — Structural tokens (brand-independent)

These categories stay shared across all brands:

- **Spacing** (`--spacing-*`) — 4px through 48px scale
- **Z-index** (`--z-*`) — layer ordering
- **Transitions** (`--duration-*`, `--ease-*`) — timing functions
- **Container breakpoints** (`--container-*`) — responsive layout
- **Layout dimensions** — tile sizes, header heights, sidebar widths, icon sizes, swimlane measurements, shop tile geometry, input sizing, button sizing
- **Typography scale** (`--text-xs` through `--text-2xl`) — size scale (not font family)
- **Line heights** (`--leading-*`)
- **Font weights** (`--font-normal` through `--font-extrabold`)

### tokens-playfame.css — PlayFame visual tokens

These categories are brand-specific:

- **Base color scale** (`--color-base-0` through `--color-base-100`) — the purple palette
- **Brand accent colors** (`--color-accent-primary-*`, `--color-accent-secondary-*`)
- **CTA/action colors** (`--color-cyan-*`, `--color-pink-*`)
- **Currency colors** (`--color-gold`, `--color-sweep`, `--color-gc`, `--color-sc`)
- **Status colors** (`--color-error`, `--color-success`, etc.)
- **Surface/semantic colors** (`--color-surface-*`, `--color-text-*`, `--color-border-*`)
- **Component-specific colors** (header, nav, sidebar, shop, tournament, quest, etc.)
- **Gradients** (`--gradient-*`)
- **Shadows with color** (`--shadow-glow-cyan`, `--shadow-card`)
- **Font families** (`--font-display`, `--font-body`)
- **Border radii** (`--radius-*`) — may differ per brand style
- **Celebration/particle colors** — brand-specific visual effects

---

## Risks and Mitigations

| Risk | Mitigation |
|-|-|
| Token split introduces visual regressions | Visual diff testing before/after. Run against PlayFame first. |
| Component CSS relies on token values that differ per brand in unexpected ways | Audit each component stylesheet after token split. Shared component CSS must only use base tokens or semantic tokens that each brand defines. |
| Variant auto-discovery picks up brand variants for wrong brand | Variants are brand-aware through the preset system, not through the registry. The registry just lists what's available; the brand preset determines what's active. |
| Brand switching doesn't reset all state | BrandProvider should dispatch a state reset on brand change (wallet, game state, etc.) or at minimum reset variant selections to the new brand's preset. |
| Some features use hardcoded PlayFame-specific assets (images, copy) | Audit features for brand-specific assets. Create a brand asset resolver: `getBrandAsset(brand, 'logo')`. |

---

## Success Criteria

Phase 1 is complete when:
- [ ] Brand type system exists with PlayFame registered
- [ ] Token files are split (base + PlayFame) with zero visual regressions
- [ ] BrandProvider wraps the app and sets `data-brand` attribute
- [ ] Brand switcher exists in demo-ui toolbar
- [ ] Feature gating mechanism works (tested by temporarily disabling a feature)
- [ ] All existing tests pass

Phase 2 is complete when:
- [ ] MegaBonanza brand appears in switcher with its own logo
- [ ] Switching to MegaBonanza applies visually distinct theme
- [ ] Tournament features are hidden under MegaBonanza
- [ ] MegaBonanza loyalty dialog renders its own UI
- [ ] Switching back to PlayFame restores all original behavior
- [ ] No regressions in PlayFame brand

Phase 3 ongoing:
- [ ] Each new brand-specific variant is added as a standalone PR
- [ ] Brand definitions are the only files that need updating when adding a new variant to a brand
