/**
 * Cross-cutting shared types for the Retool bridge layer.
 *
 * Today this only carries the brand-identifier alias. Prod retool always
 * passes `retoolContext.configVars.BRAND_NAME` (a slug like `"mcluck"` or
 * `"playfame"`) and every prod query resolves the local brand id via
 * `WITH selected_brand AS (SELECT id FROM <feature>.brands WHERE name =
 * '{{ slug }}')`. Save RPCs take `text brand_name`, not numeric id.
 *
 * The demo mirrors that contract: feature components, picker bridges, and
 * Retool event scripts that thread a brand identifier MUST use this slug
 * shape — never a numeric `core.brands.id`. Resolution to a numeric id
 * happens server-side, inside the SQL body. See
 * `docs/audit/05-brand-sync-research.md` for the full rationale and the
 * Phase A.1 / D.0 pivot status in `docs/audit/00-synthesis.md`.
 */

import type { Retool as RetoolNS } from '@tryretool/custom-component-support'

/**
 * The active brand identifier as it travels through the React + Retool
 * layers. Always a slug (e.g. `"mcluck"`), never a numeric id. Prefer this
 * alias over `string` when a value semantically represents a brand so reads
 * stay grep-friendly across the codebase.
 */
export type BrandName = string

/**
 * Adapts a typed object payload to Retool's recursive serializable object boundary.
 */
export function toRetoolSerializableObject(value: object): RetoolNS.SerializableObject {
  return value as unknown as RetoolNS.SerializableObject
}

/**
 * Adapts a typed array payload to Retool's recursive serializable array boundary.
 */
export function toRetoolSerializableArray(value: readonly unknown[]): RetoolNS.SerializableArray {
  return value as unknown as RetoolNS.SerializableArray
}
