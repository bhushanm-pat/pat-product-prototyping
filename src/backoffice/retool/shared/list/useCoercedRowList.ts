import { useMemo } from 'react'

import { coerceRowList } from './coerce'

/**
 * Memoizes Retool row coercion for list bridges.
 *
 * @param raw - Raw Retool query data or query wrapper.
 * @param coerceRow - Feature-specific row projector.
 * @returns Typed rows with malformed entries dropped.
 */
export function useCoercedRowList<TRow>(raw: unknown, coerceRow: (item: unknown) => TRow | null): readonly TRow[] {
  return useMemo(() => coerceRowList(raw, coerceRow), [raw, coerceRow])
}
