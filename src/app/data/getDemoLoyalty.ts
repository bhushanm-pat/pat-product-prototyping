import { XP_VARIANT } from '@/app/stores/features/useLoyaltyStore'
import type { LoyaltyDialogProps, LoyaltyLevel } from '@/app/types/loyalty.d'

// Local images in public/assets/images/loyalty/
const LOCAL_IMG_PATH = '/assets/images/loyalty'

/**
 * Returns mock data for the LoyaltyDialog demo.
 * Based on native PlayFame LoyaltyProgressModalContent data structure.
 *
 * @returns Mock LoyaltyDialog props excluding isOpen, onClose, and animationType
 */
export function getDemoLoyaltyDialogProps(): Omit<LoyaltyDialogProps, 'isOpen' | 'onClose' | 'animationType'> {
  return {
    // Level Type - NUMBERED shows rank overlay on badge, NAMED shows just the badge
    levelType: 'NUMBERED',

    // Current Level
    levelCurrent: {
      rank: 12,
      name: 'Newcomer',
      icon: `${LOCAL_IMG_PATH}/level-12.webp`,
      iconSmall: `${LOCAL_IMG_PATH}/level-12.webp`,
      xpRequired: 10000,
    },

    // Next Level
    levelNext: {
      rank: 13,
      name: 'Newcomer',
      icon: `${LOCAL_IMG_PATH}/level-12.webp`,
      iconSmall: `${LOCAL_IMG_PATH}/level-12.webp`,
      xpRequired: 15000,
    },

    // Progress
    progressPercentage: 84,
    percentageDecimals: 0,

    // XP Data
    xpCurrent: 12450,
    xpVariant: {
      variantName: 'FamePoints',
      variantAbbreviation: 'FP',
    },

    // URLs
    detailsUrl: 'https://www.playfame.com/loyalty-program',
    termsUrl: 'https://www.playfame.com/terms',

    // Images - using local assets
    headerImageSrc: `${LOCAL_IMG_PATH}/fame-club-dialog-header.webp`,
    starlightImageSrc: undefined, // No starlight image locally
  }
}

/**
 * Returns mock data for a NAMED level type loyalty dialog.
 * Use this to test named levels like "Rising Star", "Gold Member", etc.
 */
export function getDemoLoyaltyDialogPropsNamed(): Omit<LoyaltyDialogProps, 'isOpen' | 'onClose' | 'animationType'> {
  return {
    levelType: 'NAMED',

    levelCurrent: {
      rank: 3,
      name: 'Local Celeb',
      icon: `${LOCAL_IMG_PATH}/level-local-celeb.webp`,
      iconSmall: `${LOCAL_IMG_PATH}/level-local-celeb.webp`,
      xpRequired: 5000,
    },

    levelNext: {
      rank: 4,
      name: 'Rising Star',
      icon: `${LOCAL_IMG_PATH}/level-local-celeb.webp`,
      iconSmall: `${LOCAL_IMG_PATH}/level-local-celeb.webp`,
      xpRequired: 10000,
    },

    progressPercentage: 62.5,
    percentageDecimals: 1,

    xpCurrent: 8125,
    xpVariant: {
      variantName: 'FamePoints',
      variantAbbreviation: 'FP',
    },

    detailsUrl: 'https://www.playfame.com/loyalty-program',
    termsUrl: 'https://www.playfame.com/terms',

    headerImageSrc: `${LOCAL_IMG_PATH}/fame-club-dialog-header.webp`,
    starlightImageSrc: undefined,
  }
}

/**
 * Generates LoyaltyDialog props from store state.
 *
 * Used to wire the LoyaltyDialog component to the useLoyaltyStore.
 * Converts store state into the props format expected by LoyaltyDialog.
 *
 * @param xp - Current XP from store
 * @param currentLevel - Current level from store (derived from XP)
 * @param nextLevel - Next level from store (or current if at max)
 * @param progressPercentage - Progress percentage toward next level (0-100)
 * @returns LoyaltyDialog props excluding isOpen, onClose, and animationType
 *
 * @example
 * ```tsx
 * const { xp, currentLevel, nextLevel, progressPercentage } = useLoyaltyData()
 * const dialogProps = getLoyaltyDialogPropsFromStore(xp, currentLevel, nextLevel, progressPercentage)
 * return <LoyaltyDialog {...dialogProps} isOpen={isOpen} onClose={handleClose} />
 * ```
 */
/** MB-specific XP variant — "Mega Points" / "MP" */
const MB_XP_VARIANT = {
  variantName: 'MegaPoints',
  variantAbbreviation: 'MP',
}

/**
 * Provides the get Loyalty Dialog Props From Store runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function getLoyaltyDialogPropsFromStore(
  xp: number,
  currentLevel: LoyaltyLevel,
  nextLevel: LoyaltyLevel,
  progressPercentage: number,
  brandId = 'playfame',
  nowMs = Date.now(),
): Omit<LoyaltyDialogProps, 'isOpen' | 'onClose' | 'animationType'> {
  const isMB = brandId === 'megabonanza'
  const domain = isMB ? 'megabonanza.com' : 'playfame.com'

  return {
    levelType: isMB ? 'TIME_BOXED' : 'NAMED',

    levelCurrent: currentLevel,
    levelNext: nextLevel,

    progressPercentage,
    percentageDecimals: 0,

    xpCurrent: xp,
    xpVariant: isMB ? MB_XP_VARIANT : XP_VARIANT,

    // Timeboxed: expires 3 days from now (mock)
    levelExpiresAt: isMB ? nowMs + 3 * 24 * 60 * 60 * 1000 : undefined,

    detailsUrl: `https://www.${domain}/loyalty-program`,
    termsUrl: `https://www.${domain}/terms`,

    headerImageSrc: isMB ? undefined : `${LOCAL_IMG_PATH}/fame-club-dialog-header.webp`,
    starlightImageSrc: undefined,
  }
}
