# Data and API Guide for LLM Coding Agents

**Purpose**: Mock data flow and API-like getter patterns.
**Read This When**: Adding data, changing mock responses, or wiring feature inputs.
**Stack**: Frontend-only Vite app with static JSON/TypeScript data modules.

## Core Rule

There is no backend. Treat `src/app/data/` and `src/backoffice/data/` as mock API boundaries. Components read through getter/helper modules instead of importing raw JSON directly.

## Data Placement

| Data owner | Location | Notes |
|-|-|-|
| App mock data | `src/app/data/` | Mobile app feature data and getter functions |
| App model types | `src/app/types/` or owner module | Shared public app shapes |
| Backoffice data | `src/backoffice/data/` | BO mock data and co-located BO types |
| Static assets | `public/` | JSON image paths should resolve from public root |
| Scenario/demo state | `src/demo-ui/stores/` | Harness state, not app API data |

## Decision Tree

1. Static data only? Add or edit `src/app/data/*.json` or a typed data module.
2. Filtering, sorting, current date, or derived values? Put logic in a getter/helper.
3. User-mutated runtime state? Use a Zustand store.
4. Backoffice-only data? Keep it in `src/backoffice/data/`.
5. Shared pure transform? Put it under the owning domain or `src/shared/` if truly cross-domain.

## Template: JSON + Getter

```json
{
  "id": "feature-1",
  "title": "Feature",
  "items": [
    { "id": "a", "amount": 100 }
  ]
}
```

```ts
import featureData from './featureData.json'
import type { FeatureData } from '@/app/types/feature'

/** Returns read-only mock feature data. */
export function getFeatureData(): FeatureData {
  return featureData as FeatureData
}
```

## Template: Derived Getter

```ts
import offersData from './offersData.json'
import type { Offer } from '@/app/types/offer'

/** Returns active offers sorted by display order. */
export function getActiveOffers(now = new Date()): Offer[] {
  const offers = offersData as Offer[]

  return offers
    .filter((offer) => new Date(offer.startsAt) <= now && now < new Date(offer.endsAt))
    .sort((a, b) => a.displayOrder - b.displayOrder)
}
```

Pass `now` as a parameter when tests need deterministic date behavior.

## Asset Paths

Use public-root paths in data:

```json
{ "image": "/assets/images/my-icon.png" }
```

Do not point JSON at source-relative paths.

## Backoffice Retool Data

Retool-backed BO pages adapt local data through `src/backoffice/retool/integration/mockData.ts`. Keep Retool DTO mapping there instead of leaking Retool shapes into app data.

## Common Mistakes

- **Don't**: Import JSON directly in components. **Do**: use a getter/helper.
- **Don't**: Mutate JSON at runtime. **Do**: use Zustand for session state.
- **Don't**: Put BO data in `src/app/data/`. **Do**: keep BO types and mock data under `src/backoffice/data/`.
- **Don't**: Use live APIs for this mock unless explicitly requested. **Do**: model the response locally.
- **Don't**: Use hidden current-date logic in components. **Do**: centralize in deterministic helpers.

## On-Demand References

| Detail | Serena Memory |
|-|-|
| Folder ownership | `codebase_structure` |
| TypeScript/import conventions | `code_style_conventions` |
| Retool data bridge | `backoffice/retool_component_integration` |
