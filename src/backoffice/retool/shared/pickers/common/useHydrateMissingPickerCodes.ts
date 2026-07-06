import { useEffect, useRef } from 'react'
import type { PickerBridge } from './types'

/** Inputs for hydrating picker codes that are selected but absent from cache. */
export interface HydrateMissingPickerCodesOptions<TOption, TFilter, TParams> {
  enabled: boolean
  triggerKey: string
  codes: readonly string[]
  filter: TFilter
  bridge: Pick<PickerBridge<TOption, TFilter, TParams>, 'knownByCode' | 'hydratedCodes' | 'hydrateCodes'>
}

/** Hydrate selected picker codes that are neither known nor already checked. */
export function useHydrateMissingPickerCodes<TOption, TFilter, TParams>(
  options: HydrateMissingPickerCodesOptions<TOption, TFilter, TParams>,
): void {
  const { enabled, triggerKey, codes, filter, bridge } = options
  const latest = useRef({ codes, filter, bridge })
  latest.current = { codes, filter, bridge }

  useEffect(() => {
    if (!enabled) return
    const current = latest.current
    const missing = current.codes.filter(
      (code) => code.length > 0 && !current.bridge.knownByCode.has(code) && !current.bridge.hydratedCodes.has(code),
    )
    if (missing.length > 0) {
      current.bridge.hydrateCodes(missing, current.filter)
    }
  }, [enabled, triggerKey])
}
