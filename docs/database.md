# Data Models and State Guide for LLM Coding Agents

**Purpose**: Type and state rules for a frontend-only mock with no database.
**Read This When**: Adding models, stores, runtime state, or backoffice data types.
**Stack**: TypeScript strict + Zustand 5.

## Core Model

There is no database layer. TypeScript types are schemas; data modules simulate backend responses; Zustand stores hold session state.

## Where Models Live

| Model type | Location |
|-|-|
| Public app feature type | `src/app/types/` |
| Store-only internal type | Owning store module |
| Simulator type | `src/app/{feature}-simulator/` |
| Backoffice type | `src/backoffice/data/` |
| Shared pure type | `src/shared/` only when cross-domain |

## Type Template

```ts
export interface Quest {
  id: string
  title: string
  status: 'locked' | 'active' | 'completed'
  reward: number
}

export interface QuestLine {
  id: string
  quests: Quest[]
  metadata: {
    version: string
  }
}
```

Use arrays for has-many relationships and nested objects for has-one relationships. Prefer discriminated unions when state changes behavior.

## State Decision Tree

1. Static data: `src/app/data/` getter.
2. Component-local transient UI: `useState`.
3. Shared mutable app state: owning Zustand store.
4. Backoffice-only state: `src/backoffice/stores/`.
5. Browser persistence: add only when existing store pattern supports it.

## Store Template

```ts
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

interface FeatureState {
  selectedId: string | null
}

interface FeatureActions {
  select: (id: string) => void
  reset: () => void
}

type FeatureStore = FeatureState & FeatureActions

export const useFeatureStore = create<FeatureStore>((set) => ({
  selectedId: null,
  select: (selectedId) => set({ selectedId }),
  reset: () => set({ selectedId: null }),
}))

export function useFeatureData() {
  return useFeatureStore(useShallow((state) => ({ selectedId: state.selectedId })))
}

export function useFeatureActions() {
  return useFeatureStore(useShallow((state) => ({ select: state.select, reset: state.reset })))
}
```

## Import Rule

Import store hooks from the owning module:

```ts
import { useWalletActions } from '@/app/stores/core/useWalletStore'
```

Do not import from `@/app/stores` in production source.

## Common Mistakes

- **Don't**: Define reusable public types inside `.tsx` files. **Do**: use the owning type module.
- **Don't**: Subscribe to entire stores. **Do**: use pre-composed `useShallow` hooks.
- **Don't**: Put Backoffice types in `src/app/types/`. **Do**: co-locate BO types under `src/backoffice/data/`.
- **Don't**: Mutate store state directly. **Do**: use store actions.

## On-Demand References

| Detail | Serena Memory |
|-|-|
| Store ownership and imports | `store_import_ownership` |
| Full store templates | `component_templates` |
| Code style and TypeScript conventions | `code_style_conventions` |
| Folder ownership | `codebase_structure` |
