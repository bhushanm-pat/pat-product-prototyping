import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

export namespace Retool {
  export type SerializablePrimitive = string | number | boolean | null
  export type Serializable = SerializablePrimitive | SerializableObject | SerializableArray
  export interface SerializableObject {
    readonly [key: string]: Serializable
  }
  export type SerializableArray = readonly Serializable[]
}

type StateValue = unknown
type StateSetter = (value: StateValue) => void
type RetoolStateConfig<T> = {
  name?: string
  initialValue?: T
  label?: string
  description?: string
  inspector?: string
  [key: string]: unknown
}

export interface RetoolRuntimeApi {
  getAllState: () => Readonly<Record<string, StateValue>>
  getState: (name: string) => StateValue
  setState: (name: string, value: StateValue) => void
}

interface RetoolRuntimeContextValue {
  initialState: Readonly<Record<string, StateValue>>
  events: Readonly<Record<string, (api: RetoolRuntimeApi) => void>>
  valuesRef: React.MutableRefObject<Record<string, StateValue>>
  settersRef: React.MutableRefObject<Map<string, StateSetter>>
}

export interface RetoolRuntimeProviderProps {
  children: ReactNode
  initialState?: Readonly<Record<string, StateValue>>
  events?: Readonly<Record<string, (api: RetoolRuntimeApi) => void>>
}

const RetoolRuntimeContext = createContext<RetoolRuntimeContextValue | null>(null)

/**
 * Provides enough Retool custom-component runtime behavior for local BO mocks:
 * named state hooks share one widget state map and event callbacks can inspect
 * the latest hidden outputs before routing/navigation.
 */
export function RetoolRuntimeProvider({
  children,
  initialState = {},
  events = {},
}: RetoolRuntimeProviderProps): React.JSX.Element {
  const valuesRef = useRef<Record<string, StateValue>>({ ...initialState })
  const settersRef = useRef(new Map<string, StateSetter>())

  useEffect(() => {
    valuesRef.current = { ...initialState }
    for (const [name, setter] of settersRef.current.entries()) {
      if (Object.prototype.hasOwnProperty.call(valuesRef.current, name)) {
        setter(valuesRef.current[name])
      }
    }
  }, [initialState])

  const value = useMemo(() => ({ initialState, events, valuesRef, settersRef }), [initialState, events])

  return <RetoolRuntimeContext.Provider value={value}>{children}</RetoolRuntimeContext.Provider>
}

function useRuntimeContext(): RetoolRuntimeContextValue | null {
  return useContext(RetoolRuntimeContext)
}

function useRuntimeApi(context: RetoolRuntimeContextValue | null): RetoolRuntimeApi {
  return useMemo(
    () => ({
      getAllState: () => ({ ...(context?.valuesRef.current ?? {}) }),
      getState: (name: string) => context?.valuesRef.current[name],
      setState: (name: string, value: StateValue) => {
        if (context === null) return
        context.valuesRef.current[name] = value
        context.settersRef.current.get(name)?.(value)
      },
    }),
    [context],
  )
}

function readInitialValue<T>(context: RetoolRuntimeContextValue | null, config: RetoolStateConfig<T>, fallback: T): T {
  if (config.name !== undefined && context !== null) {
    const existing = context.valuesRef.current[config.name]
    if (existing !== undefined) return existing as T
  }
  return config.initialValue ?? fallback
}

function useStatePair<T>(config: RetoolStateConfig<T>, fallback: T): readonly [T, (value: T) => void] {
  const context = useRuntimeContext()
  const name = config.name
  const [value, setValue] = useState<T>(() => readInitialValue(context, config, fallback))

  useEffect(() => {
    if (name === undefined || context === null) return undefined
    if (context.valuesRef.current[name] === undefined) {
      context.valuesRef.current[name] = value
    }
    const setNamedValue = (next: StateValue): void => {
      setValue(next as T)
    }
    context.settersRef.current.set(name, setNamedValue)
    return () => {
      if (context.settersRef.current.get(name) === setNamedValue) {
        context.settersRef.current.delete(name)
      }
    }
  }, [context, name, value])

  const setRuntimeValue = useCallback(
    (next: T): void => {
      if (name !== undefined && context !== null) {
        context.valuesRef.current[name] = next
      }
      setValue(next)
    },
    [context, name],
  )

  return [value, setRuntimeValue] as const
}

function useComponentSettings(_settings?: unknown): void {
  useRef(undefined)
}

function useEventCallback(config: { name: string }): () => void {
  const context = useRuntimeContext()
  const api = useRuntimeApi(context)
  return useCallback(() => {
    context?.events[config.name]?.(api)
  }, [api, config.name, context])
}

export const Retool = {
  useStateBoolean: (config: RetoolStateConfig<boolean>) => useStatePair(config, false),
  useStateNumber: (config: RetoolStateConfig<number>) => useStatePair(config, 0),
  useStateString: (config: RetoolStateConfig<string>) => useStatePair(config, ''),
  useStateObject: (config: RetoolStateConfig<Retool.SerializableObject>) =>
    useStatePair<Retool.SerializableObject>(config, {}),
  useStateArray: (config: RetoolStateConfig<Retool.SerializableArray>) =>
    useStatePair<Retool.SerializableArray>(config, []),
  useStateEnumeration: (config: RetoolStateConfig<string>) => useStatePair(config, ''),
  useComponentSettings,
  useEventCallback,
}
