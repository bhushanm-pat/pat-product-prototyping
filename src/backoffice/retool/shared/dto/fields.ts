/**
 * Tiny scalar field-spec builders for `defineDto`. Compresses the 5-line
 * `{ kind, camel, snake, empty }` literals editors otherwise repeat for every
 * scalar field. snake_case derives from camelCase when omitted (any `[A-Z]`
 * gets a leading underscore, lowercased — `displayName` → `display_name`,
 * `oldLogic` → `old_logic`).
 *
 * Always pass an explicit `snake` when the DB column doesn't follow the
 * standard camel↔snake transform (e.g. acronym handling, legacy column names).
 */

import type { ArrayFieldSpec, ScalarFieldSpec } from './defineDto'

const UPPER_RE = /[A-Z]/g

/** Convert a camelCase identifier to snake_case for default DB-column reads. */
export function camelToSnake(camel: string): string {
  return camel.replace(UPPER_RE, (c) => `_${c.toLowerCase()}`)
}

/** Optional `empty` / `loadDefault` overrides for a scalar field builder. */
interface ScalarBuilderOpts<V> {
  /** Override the create-mode default. */
  empty?: V
  /** Override the loaded-payload fallback (defaults to `empty`). */
  loadDefault?: V
}

/** Optional `empty` / `loadDefault` overrides for an array field builder. */
interface ArrayBuilderOpts<E> {
  /** Override the create-mode default. */
  empty?: readonly E[]
  /** Override the loaded-payload fallback (defaults to `empty`). */
  loadDefault?: readonly E[]
}

/** Required string field; default `empty` is `''`. */
export function requiredString(
  camel: string,
  snake?: string,
  opts?: ScalarBuilderOpts<string>,
): ScalarFieldSpec<string, 'string'> {
  return makeScalar('string', camel, snake, '', opts)
}

/** Nullable string field; default `empty` is `null`. */
export function nullableString(
  camel: string,
  snake?: string,
  opts?: ScalarBuilderOpts<string | null>,
): ScalarFieldSpec<string | null, 'string|null'> {
  return makeScalar('string|null', camel, snake, null, opts)
}

/** Required (finite) number field; default `empty` is `0`. */
export function requiredNumber(
  camel: string,
  snake?: string,
  opts?: ScalarBuilderOpts<number>,
): ScalarFieldSpec<number, 'number'> {
  return makeScalar('number', camel, snake, 0, opts)
}

/** Nullable (finite) number field; default `empty` is `null`. */
export function nullableNumber(
  camel: string,
  snake?: string,
  opts?: ScalarBuilderOpts<number | null>,
): ScalarFieldSpec<number | null, 'number|null'> {
  return makeScalar('number|null', camel, snake, null, opts)
}

/** Required integer field; default `empty` is `0`. */
export function requiredInteger(
  camel: string,
  snake?: string,
  opts?: ScalarBuilderOpts<number>,
): ScalarFieldSpec<number, 'integer'> {
  return makeScalar('integer', camel, snake, 0, opts)
}

/** Nullable integer field; default `empty` is `null`. */
export function nullableInteger(
  camel: string,
  snake?: string,
  opts?: ScalarBuilderOpts<number | null>,
): ScalarFieldSpec<number | null, 'integer|null'> {
  return makeScalar('integer|null', camel, snake, null, opts)
}

/** Boolean field; default `empty` is `false`. */
export function bool(
  camel: string,
  snake?: string,
  opts?: ScalarBuilderOpts<boolean>,
): ScalarFieldSpec<boolean, 'boolean'> {
  return makeScalar('boolean', camel, snake, false, opts)
}

/** String array field; drops non-string and empty-string entries. */
export function stringArray(camel: string, snake?: string, opts?: ArrayBuilderOpts<string>): ArrayFieldSpec<string> {
  const spec: ArrayFieldSpec<string> = {
    kind: 'array',
    camel,
    snake: snake ?? camelToSnake(camel),
    empty: opts?.empty ?? [],
    coerceElement: nonEmptyStringElement,
  }
  if (opts?.loadDefault !== undefined) {
    Object.assign(spec, { loadDefault: opts.loadDefault })
  }
  return spec
}

/** Coerce one DTO array element to a non-empty string, or drop it. */
export function nonEmptyStringElement(raw: unknown): string | null {
  return typeof raw === 'string' && raw.length > 0 ? raw : null
}

/** Internal: assemble a scalar spec object with the right discriminator + defaults. */
function makeScalar<V, K extends ScalarFieldSpec<V>['kind']>(
  kind: K,
  camel: string,
  snake: string | undefined,
  fallback: V,
  opts?: ScalarBuilderOpts<V>,
): ScalarFieldSpec<V, K> {
  const spec = {
    kind,
    camel,
    snake: snake ?? camelToSnake(camel),
    empty: opts?.empty !== undefined ? opts.empty : fallback,
  } as ScalarFieldSpec<V, K>
  if (opts?.loadDefault !== undefined) {
    Object.assign(spec, { loadDefault: opts.loadDefault })
  }
  return spec
}
