/**
 * FreeRewardPreviewStore
 *
 * Coordinates the demo-ui "Reward View" preview. The editor panel writes
 * control state here (prize combo, pool toggles, open/closed flag, replay
 * counter). `FreeRewardPreviewDialog` — mounted inside the phone mock via
 * `GlobalDialogs` — reads this store and renders the baseline reward view as
 * a real modal, so fireworks and brand tokens apply correctly.
 *
 * The store owns sanitization: prizes and enabled pool types are normalized
 * on write, so stale persisted/seeded values can never reach the dialog.
 * Readers consume store state directly without their own drift-repair
 * effects.
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { FREE_REWARD_FEATURE_KEYS, type FreeRewardFeatureKey } from '@/app/config/freeRewardView'
import { generateRandomFreeCombo } from '@/app/data/random-reward/freeRewardComboGenerator'
import type { Prize } from '@/app/types/random-reward'

interface FreeRewardPreviewState {
  /** Whether the preview dialog is visible inside the phone mock. */
  isOpen: boolean
  /** Pool of feature keys available to the random generator. */
  enabledTypes: readonly FreeRewardFeatureKey[]
  /** Current prize combo to render. */
  prizes: Prize[]
  /** Incremented to force a remount so entrance animations replay. */
  replayKey: number
}

interface FreeRewardPreviewActions {
  open: () => void
  close: () => void
  setEnabledTypes: (types: readonly FreeRewardFeatureKey[]) => void
  setPrizes: (prizes: Prize[]) => void
  replay: () => void
}

type Store = FreeRewardPreviewState & FreeRewardPreviewActions

function isFreeRewardFeatureKey(value: string): value is FreeRewardFeatureKey {
  return FREE_REWARD_FEATURE_KEYS.includes(value as FreeRewardFeatureKey)
}

/**
 * Collapse a raw type list to the canonical free-reward order, dropping
 * unknown/duplicate keys. Always yields at least one key (`gc`) so the pool
 * can never be empty.
 */
function normalizeEnabledTypes(types: readonly string[]): FreeRewardFeatureKey[] {
  const selectedTypes = new Set(types)
  const normalizedTypes = FREE_REWARD_FEATURE_KEYS.filter((key) => selectedTypes.has(key))
  return normalizedTypes.length > 0 ? normalizedTypes : ['gc']
}

/**
 * Drop prizes whose feature key is not in the enabled pool. When nothing
 * survives, fall back to a freshly generated combo for the enabled types so
 * the preview always has something renderable.
 */
function normalizePrizesForEnabledTypes(
  prizes: readonly Prize[],
  enabledTypes: readonly FreeRewardFeatureKey[],
): Prize[] {
  const enabledTypeSet = new Set(enabledTypes)
  const normalizedPrizes = prizes.filter((prize) => {
    return isFreeRewardFeatureKey(prize.featureKey) && enabledTypeSet.has(prize.featureKey)
  })

  return normalizedPrizes.length > 0 ? [...normalizedPrizes] : generateRandomFreeCombo({ allowedTypes: enabledTypes })
}

/**
 * Provides the use Free Reward Preview Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useFreeRewardPreviewStore = create<Store>((set, get) => ({
  isOpen: false,
  enabledTypes: FREE_REWARD_FEATURE_KEYS,
  prizes: [],
  replayKey: 0,

  open: () => {
    set((s) => ({ isOpen: true, replayKey: s.replayKey + 1 }))
  },
  close: () => {
    set({ isOpen: false })
  },
  setEnabledTypes: (types) => {
    const enabledTypes = normalizeEnabledTypes(types)
    set({ enabledTypes, prizes: normalizePrizesForEnabledTypes(get().prizes, enabledTypes) })
  },
  setPrizes: (prizes) => {
    set((s) => ({
      prizes: normalizePrizesForEnabledTypes(prizes, normalizeEnabledTypes(s.enabledTypes)),
      replayKey: s.replayKey + 1,
    }))
  },
  replay: () => {
    set((s) => ({ replayKey: s.replayKey + 1 }))
  },
}))

/** Data hook: re-renders on open/prize change. */
export function useFreeRewardPreviewData(): Pick<
  FreeRewardPreviewState,
  'isOpen' | 'prizes' | 'replayKey' | 'enabledTypes'
> {
  return useFreeRewardPreviewStore(
    useShallow((s) => ({
      isOpen: s.isOpen,
      prizes: s.prizes,
      replayKey: s.replayKey,
      enabledTypes: s.enabledTypes,
    })),
  )
}

/** Action hook: stable, never re-renders. */
export function useFreeRewardPreviewActions(): FreeRewardPreviewActions {
  return useFreeRewardPreviewStore(
    useShallow((s) => ({
      open: s.open,
      close: s.close,
      setEnabledTypes: s.setEnabledTypes,
      setPrizes: s.setPrizes,
      replay: s.replay,
    })),
  )
}
