/**
 * Brand identifiers.
 *
 * Single source for compile-time brand IDs and runtime URL validation.
 *
 * @module brands/_ids
 */

/** Stable brand IDs supported by the mock app. */
export const BRAND_IDS = ['playfame', 'megabonanza', 'jackpota', 'spindoo', 'ace'] as const

/** Unique identifier for a brand. */
export type BrandId = (typeof BRAND_IDS)[number]
