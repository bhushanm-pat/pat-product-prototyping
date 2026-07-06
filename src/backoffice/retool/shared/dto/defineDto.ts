/**
 * `defineDto` — emit the (Empty const, coerce function) pair from one
 * declarative spec, with the field interface kept as the source-of-truth
 * type parameter. Replaces the hand-maintained
 * `EMPTY_X` + `coerceLoadedX` + per-feature pickString/pickNumber helpers
 * the random-reward editors used to ship.
 *
 * Adding a field is one edit: extend the interface and the spec
 * simultaneously, or get a compile error from the spec's `fields`
 * mapped-type constraint. The previous shape silently accepted missing
 * fields in the coercer (no compile error if the loader forgot one).
 *
 * **Canonical contract surface.** Every loaded entity in this codebase —
 * including editors that hydrate UI-only `draftRewards: Reward[]` fields
 * via the two-phase reward splice (ADR-0003) — declares its loaded shape
 * through `defineDto`. The point is to mirror the prod admin DTO byte-
 * for-byte so React components drop into production Retool unchanged on
 * swap day; see CLAUDE.md § "Guiding principle (immutable)". UI-only
 * fields the prod DTO does not carry (e.g. `draftRewards`) appear as
 * `kind: 'custom'` entries that load to a safe empty default and get
 * populated post-load by the bridge layer.
 *
 * `kind: 'custom'` / `'object'` coercers receive the parent record as
 * the second argument; `kind: 'array'` `coerceElement` also receives the
 * element index and parent record. This lets one field's coercion read
 * a sibling (e.g. loyalty levels read the system's `levelType`) without
 * a separate post-processing pass.
 */

import { isRecord } from '@/backoffice/retool/shared/object'
import { readBoolean } from '@/backoffice/retool/shared/retool/cells'

/** Scalar field discriminators. */
export type ScalarKind = 'string' | 'string|null' | 'number' | 'number|null' | 'integer' | 'integer|null' | 'boolean'

/** Map a scalar discriminator to the TS type the field reads as. */
export type KindToType<K extends ScalarKind> = K extends 'string'
  ? string
  : K extends 'string|null'
    ? string | null
    : K extends 'number' | 'integer'
      ? number
      : K extends 'number|null' | 'integer|null'
        ? number | null
        : K extends 'boolean'
          ? boolean
          : never

/** Allowed scalar kinds for a target value type. */
type ScalarKindFor<V> = [V] extends [string]
  ? 'string'
  : [V] extends [string | null]
    ? 'string|null'
    : [V] extends [number]
      ? 'number' | 'integer'
      : [V] extends [number | null]
        ? 'number|null' | 'integer|null'
        : [V] extends [boolean]
          ? 'boolean'
          : never

/** Common spec keys for every field. */
interface BaseFieldSpec<V> {
  /** Camel-case key read from the input (admin JSON projection). */
  camel: string
  /** Snake-case key read from the input (raw DB row fallback). */
  snake: string
  /** Value used in the `Empty` const (create-mode default). */
  empty: V
  /**
   * Optional fallback used when the field is missing or malformed in a
   * loaded payload. Defaults to `empty`. Use this for fields where the
   * "create-mode default" should differ from the "loader fallback" — e.g.
   * `expirationDurationMs` defaults to 24h on create but falls back to 1h
   * on a malformed loaded value.
   */
  loadDefault?: V
}

/** Scalar field spec narrowed by the target value type. */
export interface ScalarFieldSpec<V, K extends ScalarKind = ScalarKindFor<V>> extends BaseFieldSpec<V> {
  kind: K
}

/** Array field spec — coerceElement returns null to drop the entry.
 *  `index` is the element's 0-based position; `parent` is the parent record
 *  (the object holding the array field). Both are optional and ignored by
 *  most callers; needed for index-based fallback codes (chain-offer themes)
 *  and for cross-field reads (loyalty levels reading the system levelType). */
export interface ArrayFieldSpec<E> extends BaseFieldSpec<readonly E[]> {
  kind: 'array'
  coerceElement: (raw: unknown, index: number, parent: Record<string, unknown>) => E | null
}

/** Nested-object field spec — coerce returns null when input isn't valid.
 *  `parent` is the parent record (the object holding this object field). */
export interface ObjectFieldSpec<O> extends BaseFieldSpec<O | null> {
  kind: 'object'
  coerce: (raw: unknown, parent: Record<string, unknown>) => O | null
}

/** Custom field spec — full-control coercer that always returns a value.
 *  `parent` is the parent record (the object holding this custom field). */
export interface CustomFieldSpec<V> extends BaseFieldSpec<V> {
  kind: 'custom'
  coerce: (raw: unknown, parent: Record<string, unknown>) => V
}

/**
 * The set of valid field specs for one target value V. The conditional
 * picks scalar / array / object / custom based on V's shape; consumers can
 * always fall back to `kind: 'custom'` for shapes that don't map cleanly.
 */
export type FieldSpec<V> =
  | (ScalarKindFor<V> extends never ? never : ScalarFieldSpec<V>)
  | (V extends readonly (infer E)[] ? ArrayFieldSpec<E> : never)
  | (V extends infer O | null
      ? O extends object
        ? O extends readonly unknown[]
          ? never
          : ObjectFieldSpec<O>
        : never
      : never)
  | CustomFieldSpec<V>

/** Full DTO spec — one entry per declared field of T. */
export interface DtoSpec<T> {
  /**
   * Optional pre-processor applied to the raw input before identity and
   * field reads. Use for `coerceJsonb` etc. on payloads that may arrive
   * stringified.
   */
  preprocess?: (raw: unknown) => unknown
  /**
   * Predicate that decides whether the input represents a real loaded
   * entity vs. a missing / empty / new-mode payload. Returning `false`
   * makes `coerce` emit `null`.
   *
   * Default: `parsed.code` is a non-empty string (matches the existing
   * "code missing → new mode" convention used across editors).
   *
   * Set to `null` to disable the identity check (every plausible object
   * coerces to a value).
   */
  identity?: ((parsed: Record<string, unknown>) => boolean) | null
  /** One entry per declared field of T. */
  fields: { [K in keyof T]-?: FieldSpec<T[K]> }
}

/** Output DTO helper returned by `defineDto`. */
export interface Dto<T> {
  /** Frozen create-mode default. Spread-and-patch to mutate. */
  Empty: T
  /** Coerce a loaded payload to T, or null when the input is implausible. */
  coerce: (raw: unknown) => T | null
}

/**
 * Internal: the runtime field spec union, NOT narrowed by V. The public
 * `FieldSpec<V>` filters per-V at the spec-construction site so consumers
 * get a compile error on drift; once the spec is built, the runtime walker
 * needs the full union to switch on `kind`.
 */
type AnyFieldSpec =
  ScalarFieldSpec<unknown, ScalarKind> | ArrayFieldSpec<unknown> | ObjectFieldSpec<object> | CustomFieldSpec<unknown>

type FieldEntry<T> = {
  key: keyof T
  spec: AnyFieldSpec
}

const DEFAULT_IDENTITY = (parsed: Record<string, unknown>): boolean => {
  const v = parsed['code']
  return typeof v === 'string' && v.length > 0
}

function fieldEntries<T>(spec: DtoSpec<T>): Array<FieldEntry<T>> {
  return (Object.keys(spec.fields) as Array<keyof T>).map((key) => ({
    key,
    spec: spec.fields[key] as AnyFieldSpec,
  }))
}

/** Read a scalar field from a parsed payload, falling back to spec defaults. */
function readScalar(spec: ScalarFieldSpec<unknown, ScalarKind>, parsed: Record<string, unknown>): unknown {
  const fallback = spec.loadDefault !== undefined ? spec.loadDefault : spec.empty
  const raw = parsed[spec.camel] ?? parsed[spec.snake]
  if (raw === undefined || raw === null) return fallback
  switch (spec.kind) {
    case 'string':
      return typeof raw === 'string' && raw.length > 0 ? raw : fallback
    case 'string|null':
      return typeof raw === 'string' && raw.length > 0 ? raw : fallback
    case 'boolean':
      return readBoolean(raw, Boolean(fallback))
    case 'number':
    case 'number|null':
      return readNumeric(raw, false, fallback)
    case 'integer':
    case 'integer|null':
      return readNumeric(raw, true, fallback)
    default:
      return fallback
  }
}

/** Coerce raw input to a finite number; honours integer-only fields. */
function readNumeric(raw: unknown, integer: boolean, fallback: unknown): unknown {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return integer && !Number.isInteger(raw) ? fallback : raw
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (trimmed.length === 0) return fallback
    const n = Number(trimmed)
    if (!Number.isFinite(n)) return fallback
    return integer && !Number.isInteger(n) ? fallback : n
  }
  return fallback
}

/** Coerce each element of a parsed array; drops elements that fail coercion. */
function readArray<E>(spec: ArrayFieldSpec<E>, parsed: Record<string, unknown>): readonly E[] {
  const raw = parsed[spec.camel] ?? parsed[spec.snake]
  if (!Array.isArray(raw)) {
    return spec.loadDefault !== undefined ? spec.loadDefault : spec.empty
  }
  const out: E[] = []
  for (let i = 0; i < raw.length; i++) {
    const coerced = spec.coerceElement(raw[i], i, parsed)
    if (coerced !== null) out.push(coerced)
  }
  return out
}

/** Dispatch reading a single field by its kind (scalar, array, object, custom). */
function readField(spec: AnyFieldSpec, parsed: Record<string, unknown>): unknown {
  switch (spec.kind) {
    case 'array':
      return readArray(spec, parsed)
    case 'object': {
      const raw = parsed[spec.camel] ?? parsed[spec.snake]
      if (raw === undefined) {
        return spec.loadDefault !== undefined ? spec.loadDefault : spec.empty
      }
      return spec.coerce(raw, parsed)
    }
    case 'custom': {
      const raw = parsed[spec.camel] ?? parsed[spec.snake]
      return spec.coerce(raw, parsed)
    }
    case 'string':
    case 'string|null':
    case 'boolean':
    case 'number':
    case 'number|null':
    case 'integer':
    case 'integer|null':
      return readScalar(spec, parsed)
  }
}

/**
 * Build a DTO helper from a single declarative spec. Returns the
 * (Empty, coerce) pair every editor uses to seed create-mode and parse
 * a loaded payload. See module JSDoc for the prize-table exclusion.
 */
export function defineDto<T>(spec: DtoSpec<T>): Dto<T> {
  const empty = buildEmpty<T>(spec)
  const identity = spec.identity === undefined ? DEFAULT_IDENTITY : spec.identity
  const preprocess = spec.preprocess ?? ((x: unknown) => x)
  return {
    Empty: empty,
    coerce: (raw: unknown): T | null => {
      const pre = preprocess(raw)
      if (!isRecord(pre)) return null
      if (identity !== null && !identity(pre)) return null
      return readAll<T>(spec, pre)
    },
  }
}

/** Construct the immutable Empty seed used in create-mode. */
function buildEmpty<T>(spec: DtoSpec<T>): T {
  const out: Record<string, unknown> = {}
  for (const { key, spec: fieldSpec } of fieldEntries(spec)) {
    out[key as string] = fieldSpec.kind === 'array' ? [...(fieldSpec.empty as readonly unknown[])] : fieldSpec.empty
  }
  return Object.freeze(out) as T
}

/** Read every declared field off a parsed payload into a typed DTO. */
function readAll<T>(spec: DtoSpec<T>, parsed: Record<string, unknown>): T {
  const out: Record<string, unknown> = {}
  for (const { key, spec: fieldSpec } of fieldEntries(spec)) {
    out[key as string] = readField(fieldSpec, parsed)
  }
  return out as T
}
