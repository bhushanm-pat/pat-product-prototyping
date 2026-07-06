/**
 * Brand Context
 *
 * React context and hooks for consuming the active brand.
 *
 * @module brands/_context
 *
 * @example
 * ```tsx
 * import { useBrand, useIsFeatureAvailable } from '@/app/brands'
 *
 * function Header() {
 *   const brand = useBrand()
 *   const hasTournaments = useIsFeatureAvailable('tournament-swimlane')
 *   return <img src={brand.logo} alt={brand.label} />
 * }
 * ```
 */

import { createContext, use } from 'react'
import type { BrandDefinition, BrandId } from './_types'
import type { FeatureId } from '@/app/config/features'

/**
 * Context holding the active brand definition.
 * Null when no BrandProvider is mounted.
 */
export const BrandContext = createContext<BrandDefinition | null>(null)

/**
 * Get the active brand definition.
 *
 * @returns The active brand definition
 * @throws If used outside of BrandProvider
 */
export function useBrand(): BrandDefinition {
  const brand = use(BrandContext)
  if (!brand) {
    throw new Error('[useBrand] Must be used within a BrandProvider')
  }
  return brand
}

/**
 * Get the active brand ID.
 *
 * @returns The active brand ID
 * @throws If used outside of BrandProvider
 */
export function useBrandId(): BrandId {
  return useBrand().id
}

/**
 * Check if a feature is available in the active brand.
 *
 * @param featureId - The feature to check
 * @returns True if the feature is available (not explicitly disabled)
 */
export function useIsFeatureAvailable(featureId: FeatureId): boolean {
  const brand = useBrand()
  return brand.features[featureId] !== false
}
