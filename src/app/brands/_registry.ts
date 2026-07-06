/**
 * Brand Registry
 *
 * Auto-discovers and registers all brand definitions from the brands/ folder.
 * Uses Vite's import.meta.glob for automatic discovery.
 *
 * @module brands/_registry
 *
 * @example
 * ```typescript
 * import { getBrand, getAllBrands, getDefaultBrand } from '@/app/brands/_registry'
 *
 * const brand = getBrand('playfame')
 * const allBrands = getAllBrands()
 * const defaultBrand = getDefaultBrand()
 * ```
 */

import type { BrandDefinition, BrandId } from './_types'
import type { FeatureId } from '@/app/config/features'
import { logger } from '@/shared/logger'

/** Module shape expected from brand definition files. */
interface BrandModule {
  brand?: BrandDefinition
}

/** The default brand ID used when no brand is explicitly selected. */
export const DEFAULT_BRAND_ID: BrandId = 'playfame'

/**
 * Auto-import all brand definition files using Vite's glob import.
 * Pattern matches: ./brand-name/brand.ts
 */
const brandModules = import.meta.glob<BrandModule>('./*/brand.ts', {
  eager: true,
})

/** Build the brand registry from discovered modules. */
function buildRegistry(): Partial<Record<BrandId, BrandDefinition>> {
  const registry: Partial<Record<BrandId, BrandDefinition>> = {}

  for (const [path, module] of Object.entries(brandModules)) {
    if (!module.brand) {
      logger.warn(`[BrandRegistry] Missing 'brand' export in ${path}`)
      continue
    }

    const brand = module.brand
    registry[brand.id] = brand
  }

  return registry
}

/** The complete brand registry, auto-populated from folder structure. */
export const BRAND_REGISTRY: Partial<Record<BrandId, BrandDefinition>> = buildRegistry()

/**
 * Get a brand definition by ID.
 *
 * @param id - The brand ID to look up
 * @returns The brand definition, or undefined if not found
 */
export function getBrand(id: BrandId): BrandDefinition | undefined {
  return BRAND_REGISTRY[id]
}

/**
 * Get all registered brands as an array.
 *
 * @returns Array of all brand definitions
 */
export function getAllBrands(): BrandDefinition[] {
  return Object.values(BRAND_REGISTRY)
}

/**
 * Get the default brand (PlayFame).
 *
 * @returns The default brand definition
 * @throws If the default brand is not registered
 */
export function getDefaultBrand(): BrandDefinition {
  const brand = BRAND_REGISTRY[DEFAULT_BRAND_ID]
  if (!brand) {
    throw new Error(`[BrandRegistry] Default brand '${DEFAULT_BRAND_ID}' not found`)
  }
  return brand
}

/**
 * Checks feature availability from a brand id without requiring React context.
 */
export function isBrandFeatureAvailable(brandId: BrandId, featureId: FeatureId): boolean {
  const brand = getBrand(brandId) ?? getDefaultBrand()
  return brand.features[featureId] !== false
}
