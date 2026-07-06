import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dispatch, MutableRefObject, SetStateAction } from 'react'

/**
 * Config for `useEditableEntity`. The caller owns the Retool state hooks (the
 * retool-ccl build scan requires `Retool.useStateX({ name: literal })` at the
 * component source, so we can't declare them inside a shared hook) and hands
 * the three setters to this hook.
 */
export interface EditableEntityConfig<T, P> {
  /** The bundle/object loaded from the backend (null = new / unloaded). */
  loaded: T | null
  /** Defaults used when `loaded` is null. */
  empty: T
  /** Identity key for the loaded object (e.g. `bundle.code`). When it
   * changes we reset local state to match the newly-loaded object. */
  keyOf: (v: T) => string | null
  /** Returns true when the current value is savable. */
  validate: (v: T) => boolean
  /** Maps the current value to the payload shape consumed by the save
   * query (e.g. `{ rewardBundle: rerank(value) }`). */
  buildPayload: (v: T) => P
  /** `Retool.useStateObject` setter for the hidden `formState` output. */
  setFormState: (p: P) => void
  /** `Retool.useStateBoolean` setter for the hidden `isValid` output. */
  setIsValid: (v: boolean) => void
  /** `Retool.useStateBoolean` setter for the hidden `isDirty` output. */
  setIsDirty: (v: boolean) => void
}

/** Return value of `useEditableEntity`. */
export interface EditableEntity<T> {
  value: T
  setValue: Dispatch<SetStateAction<T>>
  /** Shallow-merge a partial into the value and mark dirty. */
  patch: (partial: Partial<T>) => void
  dirty: boolean
  isValid: boolean
  /** True once a non-null loaded object is present (i.e. edit vs new mode). */
  isEdit: boolean
  /** Clear the dirty flag (e.g. after cancel). */
  resetDirty: () => void
  /** Push the latest payload/valid/dirty outputs to Retool immediately. */
  syncOutputs: () => void
}

/** Callback subset pinned in a ref so inline caller callbacks do not resync outputs. */
type EditableEntityCallbacks<T, P> = Pick<
  EditableEntityConfig<T, P>,
  'keyOf' | 'validate' | 'buildPayload' | 'setFormState' | 'setIsValid' | 'setIsDirty'
>

/** Keep latest callback identities available without making effects callback-bound. */
function useEditableCallbacks<T, P>(cfg: EditableEntityConfig<T, P>): MutableRefObject<EditableEntityCallbacks<T, P>> {
  const { keyOf, validate, buildPayload, setFormState, setIsValid, setIsDirty } = cfg
  const cbRef = useRef({
    keyOf,
    validate,
    buildPayload,
    setFormState,
    setIsValid,
    setIsDirty,
  })
  cbRef.current = {
    keyOf,
    validate,
    buildPayload,
    setFormState,
    setIsValid,
    setIsDirty,
  }
  return cbRef
}

/** Write the payload, validation flag, and dirty flag to Retool hidden outputs. */
function writeEditableOutputs<T, P>(cb: EditableEntityCallbacks<T, P>, value: T, dirty: boolean): void {
  cb.setFormState(cb.buildPayload(value))
  cb.setIsValid(cb.validate(value))
  cb.setIsDirty(dirty)
}

/** Resolve a React state action against the latest value ref. */
function resolveStateAction<T>(action: SetStateAction<T>, previous: T): T {
  return typeof action === 'function' ? (action as (previousValue: T) => T)(previous) : action
}

/**
 * Generic load → edit → save state machine for Retool custom components.
 *
 *  * Initialises from `loaded ?? empty`.
 *  * Resets when `keyOf(loaded)` changes so navigating between objects
 *    correctly rehydrates the form.
 *  * Tracks a `dirty` flag flipped by every mutation until `resetDirty`.
 *  * Pushes `{ buildPayload(value), validate(value), dirty }` to the
 *    three hidden Retool output setters on every change, so a Retool save
 *    handler can read `component.formState` / `.isValid` / `.isDirty`
 *    synchronously at event-dispatch time.
 *
 * The save handler in Retool should still pass `component.formState` via
 * `additionalScope` to the save query — see
 * `docs/guides/how-to/edit-retool-app-json.md`.
 */
export function useEditableEntity<T, P>(cfg: EditableEntityConfig<T, P>): EditableEntity<T> {
  const { loaded, empty } = cfg
  const cbRef = useEditableCallbacks(cfg)

  const [valueState, setValueState] = useState<T>(() => loaded ?? empty)
  const [dirtyState, setDirtyState] = useState(false)
  const valueRef = useRef(valueState)
  const dirtyRef = useRef(dirtyState)

  // Reset-on-load-key-change: React's documented inline pattern.
  const loadedKey = loaded === null ? null : cbRef.current.keyOf(loaded)
  const prevKey = useRef<string | null>(loadedKey)
  if (prevKey.current !== loadedKey) {
    const next = loaded ?? empty
    prevKey.current = loadedKey
    valueRef.current = next
    dirtyRef.current = false
    setValueState(next)
    setDirtyState(false)
  } else {
    valueRef.current = valueState
    dirtyRef.current = dirtyState
  }
  const value = valueRef.current
  const dirty = dirtyRef.current

  // validate() can be expensive (URL regex × N, name-uniqueness scan); compute
  // once per render and reuse in the post-render sync effect. Including isValid
  // in the effect deps also fires the sync when validation outcome flips due
  // to non-value inputs (e.g. an existing-templates list arriving from Retool
  // after the editor mounts).
  const isValid = cbRef.current.validate(value)
  const isEdit = loaded !== null && loadedKey !== null && loadedKey.length > 0

  const writeOutputs = useCallback(
    (nextValue: T, nextDirty: boolean) => {
      writeEditableOutputs(cbRef.current, nextValue, nextDirty)
    },
    [cbRef],
  )

  const syncOutputs = useCallback(() => {
    writeOutputs(valueRef.current, dirtyRef.current)
  }, [writeOutputs])

  useEffect(() => {
    syncOutputs()
  }, [value, dirty, isValid, syncOutputs])

  const setValue = useCallback<Dispatch<SetStateAction<T>>>(
    (nextAction) => {
      const next = resolveStateAction(nextAction, valueRef.current)
      valueRef.current = next
      setValueState(next)
      writeOutputs(next, dirtyRef.current)
    },
    [writeOutputs],
  )

  const patch = useCallback(
    (partial: Partial<T>) => {
      const next = { ...valueRef.current, ...partial }
      valueRef.current = next
      dirtyRef.current = true
      setValueState(next)
      setDirtyState(true)
      writeOutputs(next, true)
    },
    [writeOutputs],
  )

  const resetDirty = useCallback(() => {
    dirtyRef.current = false
    setDirtyState(false)
    writeOutputs(valueRef.current, false)
  }, [writeOutputs])

  return {
    value,
    setValue,
    patch,
    dirty,
    isValid,
    isEdit,
    resetDirty,
    syncOutputs,
  }
}
