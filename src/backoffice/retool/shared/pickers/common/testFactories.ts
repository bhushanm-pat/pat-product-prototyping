/**
 * Test factories for the generic picker foundation.
 *
 * Domain picker test suites use these to build minimal, strongly-typed
 * `PickerBridge` stubs and `SelectionAvailability` values without
 * re-declaring the boilerplate per-file. Not for production use — kept in
 * the same module tree (rather than `src/test/`) because the generics need
 * visibility into the domain test imports and having them in-tree means
 * refactors of the generic types propagate automatically.
 */

import { vi } from 'vitest'
import type { PickerBridge, SelectionAvailability } from './types'

/**
 * Build a `PickerBridge<TOption, TFilter, TParams>` preloaded with empty
 * data and vi.fn() spies on every action. Pass `overrides` to replace any
 * subset of fields — e.g. `makeBridge({ rows: [option], isLoading: true })`.
 */
export function makeBridge<TOption, TFilter, TParams>(
  overrides: Partial<PickerBridge<TOption, TFilter, TParams>> = {},
): PickerBridge<TOption, TFilter, TParams> {
  const base: PickerBridge<TOption, TFilter, TParams> = {
    rows: [],
    totalCount: 0,
    isLoading: false,
    error: null,
    knownByCode: new Map<string, TOption>(),
    hydratedCodes: new Set<string>(),
    isHydrating: false,
    setParams: vi.fn<(p: TParams) => void>(),
    hydrateCodes: vi.fn<(codes: readonly string[], filter: TFilter) => void>(),
    retry: vi.fn<() => void>(),
  }
  return { ...base, ...overrides }
}

/**
 * Build a `SelectionAvailability<T>` literal of the requested discriminant.
 * For `available` / `unavailable` the caller supplies the option; for
 * `unknown` / `loading` the caller supplies the bare code.
 */
export function makeClassification<T>(kind: 'available' | 'unavailable', option: T): SelectionAvailability<T>
/** Overload: build an `unknown`/`loading` variant from a bare code. */
export function makeClassification<T>(kind: 'unknown' | 'loading', code: string): SelectionAvailability<T>
/** Implementation — dispatches based on `kind`. */
export function makeClassification<T>(
  kind: SelectionAvailability<T>['kind'],
  payload: T | string,
): SelectionAvailability<T> {
  if (kind === 'available' || kind === 'unavailable') {
    return { kind, option: payload as T }
  }
  return { kind, code: payload as string }
}
