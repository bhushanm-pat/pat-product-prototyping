import { afterEach, describe, expect, it, vi } from 'vitest'

import { reportCoercionDrops, type CoercionDropDiagnostic } from './coercionTelemetry'

describe('reportCoercionDrops', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('does nothing when no rows were dropped', () => {
    const dispatchSpy = vi.spyOn(globalThis, 'dispatchEvent')
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    reportCoercionDrops({ source: 'picker', dropped: 0, total: 3 })

    expect(dispatchSpy).not.toHaveBeenCalled()
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('dispatches a diagnostic event and warns in dev', () => {
    const diagnostic: CoercionDropDiagnostic = { source: 'picker', dropped: 2, total: 5 }
    const dispatchSpy = vi.spyOn(globalThis, 'dispatchEvent')
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    reportCoercionDrops(diagnostic)

    expect(dispatchSpy).toHaveBeenCalledTimes(1)
    const event = dispatchSpy.mock.calls[0]?.[0]
    expect((event as CustomEvent<CoercionDropDiagnostic>).type).toBe('retool:coercion-drop')
    expect((event as CustomEvent<CoercionDropDiagnostic>).detail).toEqual(diagnostic)
    expect(warnSpy).toHaveBeenCalledWith('[coercion] dropped 2/5 row(s) in picker')
  })
})
