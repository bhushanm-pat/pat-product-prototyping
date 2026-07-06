/**
 * useSimulatorListController
 *
 * Shared list-controller skeleton for the demo-ui simulator sections
 * (chain offer, questline, random reward). Each of those sections renders an
 * "active items" list plus an "add new" form and previously hand-rolled the
 * same plumbing: a 1s now-tick for live timers, an auto-select-first-item
 * effect, a unique-id generator, a create-from-config flow with error capture,
 * and a remove handler that clears the selection.
 *
 * Section-specific concerns (table columns, extra controls, brand/animation
 * inputs, dialog guards) stay in the sections. This hook only owns the common
 * controller state and the create/remove plumbing parameterized by each
 * section's registry callbacks.
 */

import { useCallback, useEffect, useState } from 'react'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import type { ValidationResult } from '@/app/simulator-shared'
import { createTimestampId } from '@/shared/utils/ids'

/** Tick interval (ms) for the live timer clock shared by simulator sections. */
const TICK_INTERVAL_MS = 1000

/** A single `[id, item]` registry entry as returned by the simulator selectors. */
export type SimulatorEntry<TItem> = [string, TItem]

export interface UseSimulatorListControllerOptions<TConfig, TItem> {
  /** Id prefix used when generating unique ids (e.g. `'chainoffer'`). */
  idPrefix: string
  /** Current registry entries, already in display order. */
  entries: ReadonlyArray<SimulatorEntry<TItem>>
  /** Registry create action; returns a success/errors result. */
  create: (id: string, config: TConfig) => ValidationResult
  /** Registry remove action. */
  remove: (id: string) => void
  /**
   * Optional pre-create config validation. When provided and it fails, the
   * errors are surfaced and `create` is not called. Mirrors the questline and
   * random-reward flows; chain offer omits it.
   */
  validate?: (config: TConfig) => ValidationResult
}

export interface SimulatorListController<TConfig> {
  /** Monotonic clock (ms) that ticks every second for live timer rendering. */
  now: number
  /** Currently selected item id, or `null` when nothing is selected. */
  selectedId: string | null
  /** Replaces the selected item id. */
  setSelectedId: (id: string | null) => void
  /** Current create/validation errors for the add form. */
  errors: string[]
  /** Replaces the current error list. */
  setErrors: (errors: string[]) => void
  /**
   * Validates (when a validator is configured), creates an item from the given
   * config, then captures errors or selects the new item. Returns the new id on
   * success, or `null` when validation/creation failed.
   */
  createFromConfig: (config: TConfig) => string | null
  /** Removes an item and clears the selection when it was selected. */
  removeItem: (id: string) => void
}

/** Generates a unique id with the given prefix. */
function generateId(prefix: string): string {
  return createTimestampId(prefix, { suffixLength: 4 })
}

/**
 * Provides the shared list-controller state and create/remove plumbing used by
 * the demo-ui simulator sections.
 *
 * @typeParam TConfig - The section's config shape passed to `create`/`validate`.
 * @typeParam TItem - The section's active-item shape stored in the registry.
 * @param options - Registry callbacks, id prefix, and optional validator.
 * @returns Controller state plus `createFromConfig` and `removeItem` helpers.
 * @example
 * const { now, selectedId, setSelectedId, errors, createFromConfig, removeItem } =
 *   useSimulatorListController({ idPrefix: 'chainoffer', entries, create, remove })
 */
export function useSimulatorListController<TConfig, TItem>(
  options: UseSimulatorListControllerOptions<TConfig, TItem>,
): SimulatorListController<TConfig> {
  const { idPrefix, entries, create, remove, validate } = options

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [errors, setErrors] = useState<string[]>([])

  const { nowMs: now } = useCurrentTime({ intervalMs: TICK_INTERVAL_MS })

  // Auto-select first item when the list changes.
  useEffect(() => {
    if (entries.length > 0 && (!selectedId || !entries.some(([id]) => id === selectedId))) {
      setSelectedId(entries[0]?.[0] ?? null)
    } else if (entries.length === 0) {
      setSelectedId(null)
    }
  }, [entries, selectedId])

  const createFromConfig = useCallback(
    (config: TConfig): string | null => {
      if (validate) {
        const validation = validate(config)
        if (!validation.success) {
          setErrors(validation.errors)
          return null
        }
      }

      const newId = generateId(idPrefix)
      const result = create(newId, config)
      if (!result.success) {
        setErrors(result.errors)
        return null
      }

      setErrors([])
      setSelectedId(newId)
      return newId
    },
    [validate, idPrefix, create],
  )

  const removeItem = useCallback(
    (id: string) => {
      remove(id)
      setSelectedId((current) => (current === id ? null : current))
    },
    [remove],
  )

  return {
    now,
    selectedId,
    setSelectedId,
    errors,
    setErrors,
    createFromConfig,
    removeItem,
  }
}
