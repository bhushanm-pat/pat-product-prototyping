import { ImageUrlGrid, ImageUrlSlot } from '@/backoffice/retool/shared/ui'
import type { FC } from 'react'
import type { ChainOfferThemeOffer } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'
import type { OfferErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/validation/validation'

/** Shared props for theme-offer image URL sections. */
export interface OfferSectionProps {
  offer: ChainOfferThemeOffer
  errors?: OfferErrors | null
  onChange: (patch: Partial<ChainOfferThemeOffer>) => void
}

/** State image URL fields mirroring retool/GameFeatures OfferValidationRules. */
export const StateImages: FC<OfferSectionProps> = ({ offer, errors, onChange }) => (
  <ImageUrlGrid
    heading='State Images'
    anchorId={`offer-${offer.code}-state`}
    data-testid={`offer-${offer.code}-state-section`}
  >
    <ImageUrlSlot
      label='Locked Image URL'
      value={offer.stateImages.lockedUrl}
      translation={{
        translationKey: `offer[${offer.code}].lockedImageUrl`,
        sourceValue: offer.stateImages.lockedUrl,
        isUrl: true,
      }}
      onChange={(next) => onChange({ stateImages: { ...offer.stateImages, lockedUrl: next } })}
      error={errors?.lockedUrl ?? undefined}
      data-testid={`offer-${offer.code}-locked-url`}
    />
    <ImageUrlSlot
      label='Unlocked Image URL'
      value={offer.stateImages.unlockedUrl}
      translation={{
        translationKey: `offer[${offer.code}].unlockedImageUrl`,
        sourceValue: offer.stateImages.unlockedUrl,
        isUrl: true,
      }}
      onChange={(next) => onChange({ stateImages: { ...offer.stateImages, unlockedUrl: next } })}
      error={errors?.unlockedUrl ?? undefined}
      data-testid={`offer-${offer.code}-unlocked-url`}
    />
    <ImageUrlSlot
      label='Claimed Image URL'
      value={offer.stateImages.claimedUrl}
      translation={{
        translationKey: `offer[${offer.code}].claimedImageUrl`,
        sourceValue: offer.stateImages.claimedUrl,
        isUrl: true,
      }}
      onChange={(next) => onChange({ stateImages: { ...offer.stateImages, claimedUrl: next } })}
      error={errors?.claimedUrl ?? undefined}
      data-testid={`offer-${offer.code}-claimed-url`}
    />
  </ImageUrlGrid>
)

/** Optional foreground overlay URL fields for one theme offer. */
export const ForegroundImages: FC<OfferSectionProps> = ({ offer, errors, onChange }) => (
  <ImageUrlGrid
    heading='Foreground Overlays'
    anchorId={`offer-${offer.code}-foreground`}
    data-testid={`offer-${offer.code}-foreground-section`}
  >
    <ImageUrlSlot
      label='Foreground Locked URL'
      value={offer.foregroundOverlays.lockedUrl}
      translation={{
        translationKey: `offer[${offer.code}].foregroundLockedImageUrl`,
        sourceValue: offer.foregroundOverlays.lockedUrl,
        isUrl: true,
      }}
      onChange={(next) =>
        onChange({
          foregroundOverlays: { ...offer.foregroundOverlays, lockedUrl: next },
        })
      }
      error={errors?.foregroundLockedUrl ?? undefined}
      data-testid={`offer-${offer.code}-fg-locked-url`}
    />
    <ImageUrlSlot
      label='Foreground Unlocked URL'
      value={offer.foregroundOverlays.unlockedUrl}
      translation={{
        translationKey: `offer[${offer.code}].foregroundUnlockedImageUrl`,
        sourceValue: offer.foregroundOverlays.unlockedUrl,
        isUrl: true,
      }}
      onChange={(next) =>
        onChange({
          foregroundOverlays: {
            ...offer.foregroundOverlays,
            unlockedUrl: next,
          },
        })
      }
      error={errors?.foregroundUnlockedUrl ?? undefined}
      data-testid={`offer-${offer.code}-fg-unlocked-url`}
    />
    <ImageUrlSlot
      label='Foreground Claimed URL'
      value={offer.foregroundOverlays.claimedUrl}
      translation={{
        translationKey: `offer[${offer.code}].foregroundClaimedImageUrl`,
        sourceValue: offer.foregroundOverlays.claimedUrl,
        isUrl: true,
      }}
      onChange={(next) =>
        onChange({
          foregroundOverlays: { ...offer.foregroundOverlays, claimedUrl: next },
        })
      }
      error={errors?.foregroundClaimedUrl ?? undefined}
      data-testid={`offer-${offer.code}-fg-claimed-url`}
    />
  </ImageUrlGrid>
)

/** Optional button icon URL fields for one theme offer. */
export const ButtonIcons: FC<OfferSectionProps> = ({ offer, errors, onChange }) => (
  <ImageUrlGrid
    heading='Button Icons'
    anchorId={`offer-${offer.code}-button`}
    data-testid={`offer-${offer.code}-button-section`}
  >
    <ImageUrlSlot
      label='Default Icon URL'
      value={offer.buttonIcons.defaultIconUrl}
      translation={{
        translationKey: `offer[${offer.code}].buttonDefaultIconUrl`,
        sourceValue: offer.buttonIcons.defaultIconUrl,
        isUrl: true,
      }}
      onChange={(next) =>
        onChange({
          buttonIcons: { ...offer.buttonIcons, defaultIconUrl: next },
        })
      }
      error={errors?.buttonDefaultIconUrl ?? undefined}
      data-testid={`offer-${offer.code}-btn-default-url`}
    />
    <ImageUrlSlot
      label='Hover Icon URL'
      value={offer.buttonIcons.hoverIconUrl}
      translation={{
        translationKey: `offer[${offer.code}].buttonHoverIconUrl`,
        sourceValue: offer.buttonIcons.hoverIconUrl,
        isUrl: true,
      }}
      onChange={(next) => onChange({ buttonIcons: { ...offer.buttonIcons, hoverIconUrl: next } })}
      error={errors?.buttonHoverIconUrl ?? undefined}
      data-testid={`offer-${offer.code}-btn-hover-url`}
    />
    <ImageUrlSlot
      label='Active Icon URL'
      value={offer.buttonIcons.activeIconUrl}
      translation={{
        translationKey: `offer[${offer.code}].buttonActiveIconUrl`,
        sourceValue: offer.buttonIcons.activeIconUrl,
        isUrl: true,
      }}
      onChange={(next) => onChange({ buttonIcons: { ...offer.buttonIcons, activeIconUrl: next } })}
      error={errors?.buttonActiveIconUrl ?? undefined}
      data-testid={`offer-${offer.code}-btn-active-url`}
    />
    <ImageUrlSlot
      label='Disabled Icon URL'
      value={offer.buttonIcons.disabledIconUrl}
      translation={{
        translationKey: `offer[${offer.code}].buttonDisabledIconUrl`,
        sourceValue: offer.buttonIcons.disabledIconUrl,
        isUrl: true,
      }}
      onChange={(next) =>
        onChange({
          buttonIcons: { ...offer.buttonIcons, disabledIconUrl: next },
        })
      }
      error={errors?.buttonDisabledIconUrl ?? undefined}
      data-testid={`offer-${offer.code}-btn-disabled-url`}
    />
    <ImageUrlSlot
      label='Claimed Icon URL'
      value={offer.buttonIcons.claimedIconUrl}
      translation={{
        translationKey: `offer[${offer.code}].buttonClaimedIconUrl`,
        sourceValue: offer.buttonIcons.claimedIconUrl,
        isUrl: true,
      }}
      onChange={(next) =>
        onChange({
          buttonIcons: { ...offer.buttonIcons, claimedIconUrl: next },
        })
      }
      error={errors?.buttonClaimedIconUrl ?? undefined}
      data-testid={`offer-${offer.code}-btn-claimed-url`}
    />
  </ImageUrlGrid>
)

/** Required reward icon URL fields mirroring retool/GameFeatures OfferValidationRules. */
export const RewardIcons: FC<OfferSectionProps> = ({ offer, errors, onChange }) => (
  <ImageUrlGrid
    heading='Reward Icons'
    anchorId={`offer-${offer.code}-reward`}
    data-testid={`offer-${offer.code}-reward-section`}
  >
    <ImageUrlSlot
      label='GC Icon URL'
      value={offer.rewardIcons.gcIconUrl}
      translation={{
        translationKey: `offer[${offer.code}].gcIconUrl`,
        sourceValue: offer.rewardIcons.gcIconUrl,
        isUrl: true,
      }}
      onChange={(next) => onChange({ rewardIcons: { ...offer.rewardIcons, gcIconUrl: next } })}
      error={errors?.gcIconUrl ?? undefined}
      data-testid={`offer-${offer.code}-gc-url`}
    />
    <ImageUrlSlot
      label='SC Icon URL'
      value={offer.rewardIcons.scIconUrl}
      translation={{
        translationKey: `offer[${offer.code}].scIconUrl`,
        sourceValue: offer.rewardIcons.scIconUrl,
        isUrl: true,
      }}
      onChange={(next) => onChange({ rewardIcons: { ...offer.rewardIcons, scIconUrl: next } })}
      error={errors?.scIconUrl ?? undefined}
      data-testid={`offer-${offer.code}-sc-url`}
    />
    <ImageUrlSlot
      label='Free Spins Icon URL'
      value={offer.rewardIcons.freeSpinsIconUrl}
      translation={{
        translationKey: `offer[${offer.code}].freeSpinsIconUrl`,
        sourceValue: offer.rewardIcons.freeSpinsIconUrl,
        isUrl: true,
      }}
      onChange={(next) =>
        onChange({
          rewardIcons: { ...offer.rewardIcons, freeSpinsIconUrl: next },
        })
      }
      error={errors?.freeSpinsIconUrl ?? undefined}
      data-testid={`offer-${offer.code}-fs-url`}
    />
    <ImageUrlSlot
      label='Purchase Icon URL'
      value={offer.rewardIcons.purchaseIconUrl}
      translation={{
        translationKey: `offer[${offer.code}].purchaseIconUrl`,
        sourceValue: offer.rewardIcons.purchaseIconUrl,
        isUrl: true,
      }}
      onChange={(next) =>
        onChange({
          rewardIcons: { ...offer.rewardIcons, purchaseIconUrl: next },
        })
      }
      error={errors?.purchaseIconUrl ?? undefined}
      data-testid={`offer-${offer.code}-purchase-url`}
    />
  </ImageUrlGrid>
)
