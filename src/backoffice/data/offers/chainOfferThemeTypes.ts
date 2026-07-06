/**
 * Chain Offer Figma Theme Types
 *
 * Data model for the chain offer theme manager.
 * Themes are created separately and referenced by templates using the "figma_map" map type.
 */

/** Per-offer image URLs within a theme */
export interface ChainOfferThemeOffer {
  offerKey: string

  // State images (required)
  lockedImageUrl: string
  unlockedImageUrl: string
  claimedImageUrl: string

  // Foreground overlay images (optional — newer themes only)
  foregroundLockedImageUrl: string
  foregroundUnlockedImageUrl: string
  foregroundClaimedImageUrl: string

  // Button state icons (optional)
  buttonDefaultIconUrl: string
  buttonHoverIconUrl: string
  buttonActiveIconUrl: string
  buttonDisabledIconUrl: string
  buttonClaimedIconUrl: string

  // Reward icons (required)
  gcIconUrl: string
  scIconUrl: string
  freeSpinsIconUrl: string
  purchaseIconUrl: string
}

/** Persisted chain offer figma theme */
export interface ChainOfferFigmaTheme {
  id: number
  name: string
  positionsJson: string
  /** Base URL for assets (convenience — not used at runtime) */
  themeAssetsBaseUrl: string | null

  // Global images
  backgroundImageUrl: string
  headerActiveImageUrl: string
  headerSuccessImageUrl: string
  headerFailImageUrl: string

  // Per-offer data
  offers: ChainOfferThemeOffer[]

  createdAt: string
  modifiedAt: string
}
