/**
 * Brand Feature Gates
 *
 * Feature IDs that brands can switch off via `brand.features`. A feature
 * either exists for a brand or it does not — there is no runtime toggle.
 * Permanent brand UI differences use brand slots, and experiments ship as
 * standalone prototype surfaces.
 *
 * @example
 * ```typescript
 * import { useIsFeatureAvailable } from '@/app/brands'
 *
 * const hasTournaments = useIsFeatureAvailable('tournament-swimlane')
 * ```
 */

/**
 * Brand-gateable feature IDs.
 *
 * - `tournament-swimlane` — tournament section in lobby and game views
 *   (e.g. MegaBonanza has no tournaments).
 * - `loyalty-swimlane` — loyalty XP progress widget and level display in the
 *   lobby (MegaBonanza ships without the loyalty program).
 * - `creators-swimlane` — creator livestream surfaces
 *   (PlayFame-only; other brands switch it off).
 * - `loyalty-feature-section` — Rive background + loyalty widget in the
 *   feature swimlane area (gated off for ace).
 */
export type FeatureId = 'tournament-swimlane' | 'loyalty-swimlane' | 'creators-swimlane' | 'loyalty-feature-section'
