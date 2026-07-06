import type { SectionAnchor } from '@/backoffice/retool/shared/ui'
import type { OfferErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/validation/validation'

/** Count non-empty validation messages for section anchor badges. */
export function countPresent(...values: (string | null | undefined)[]): number {
  return values.filter((value) => value !== null && value !== undefined).length
}

/** Build section-anchor metadata for one chain-offer theme offer editor. */
export function buildOfferSectionAnchors(offerCode: string, errors: OfferErrors | null): readonly SectionAnchor[] {
  return [
    {
      id: `offer-${offerCode}-state`,
      label: 'State Images',
      errorCount: countPresent(errors?.lockedUrl, errors?.unlockedUrl, errors?.claimedUrl),
    },
    {
      id: `offer-${offerCode}-foreground`,
      label: 'Foreground',
      errorCount: countPresent(
        errors?.foregroundLockedUrl,
        errors?.foregroundUnlockedUrl,
        errors?.foregroundClaimedUrl,
      ),
    },
    {
      id: `offer-${offerCode}-button`,
      label: 'Button Icons',
      errorCount: countPresent(
        errors?.buttonDefaultIconUrl,
        errors?.buttonHoverIconUrl,
        errors?.buttonActiveIconUrl,
        errors?.buttonDisabledIconUrl,
        errors?.buttonClaimedIconUrl,
      ),
    },
    {
      id: `offer-${offerCode}-reward`,
      label: 'Reward Icons',
      errorCount: countPresent(errors?.gcIconUrl, errors?.scIconUrl, errors?.freeSpinsIconUrl, errors?.purchaseIconUrl),
    },
  ]
}
