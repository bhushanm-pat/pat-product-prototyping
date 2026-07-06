/**
 * Multi-Brand System
 *
 * Central export for brand types, registry, context, and provider.
 *
 * @module brands
 */

export type { BrandDefinition, BrandId, BrandSocialLink } from './_types'
export type {
  BrandGameHeaderSlotProps,
  BrandPageShellHeaderMode,
  BrandPageShellSlotProps,
  BrandProfilePageSlotProps,
  BrandPromotionsPageSlotProps,
  BrandSlotComponent,
  BrandSlotId,
  BrandSlotProps,
} from './_slotTypes'
export { BRAND_IDS } from './_ids'
export {
  BRAND_REGISTRY,
  DEFAULT_BRAND_ID,
  getAllBrands,
  getBrand,
  getDefaultBrand,
  isBrandFeatureAvailable,
} from './_registry'
export { useBrand, useBrandId, useIsFeatureAvailable } from './_context'
export { getBrandBaselineSlot, useBrandSlot } from './_slots'
export { BrandProvider } from './BrandProvider'
export { useBrandSelection, useBrandStore } from './brandStore'
