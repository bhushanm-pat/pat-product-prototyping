import { Retool } from '@tryretool/custom-component-support'
import type { Retool as RetoolNS } from '@tryretool/custom-component-support'

/**
 * Three hidden output setters every editor wires through `useEditableEntity`:
 * `formState` (the save payload), `isValid` (validation outcome), `isDirty`
 * (unsaved changes flag).
 */
export interface RetoolFormOutputs {
  setFormState: (v: RetoolNS.SerializableObject) => void
  setIsValid: (v: boolean) => void
  setIsDirty: (v: boolean) => void
}

/**
 * Declares the canonical (`formState`, `isValid`, `isDirty`) hidden output
 * triple used by every form editor in this app. All three are
 * `inspector: 'hidden'`, so the inspector never shows them and a
 * per-editor `description` field is unused — retool-ccl's manifest scanner
 * also rejects non-literal descriptions, so the description must be
 * inlined per call site or omitted. Per-editor save handlers read these
 * outputs via `additionalScope.payload` at trigger time; see
 * `docs/retool-bridge.md` § Load-and-save.
 */
export function useRetoolFormOutputs(): RetoolFormOutputs {
  const [, setFormState] = Retool.useStateObject({
    name: 'formState',
    label: 'Form state (save payload)',
    inspector: 'hidden',
    initialValue: {},
  })
  const [, setIsValid] = Retool.useStateBoolean({
    name: 'isValid',
    label: 'Form is valid',
    inspector: 'hidden',
    initialValue: false,
  })
  const [, setIsDirty] = Retool.useStateBoolean({
    name: 'isDirty',
    label: 'Form has unsaved changes',
    inspector: 'hidden',
    initialValue: false,
  })
  return { setFormState, setIsValid, setIsDirty }
}
