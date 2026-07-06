/**
 * ItemEditor image blocks — offer images (locked/unlocked/claimed) and
 * button images (default/hover/active/disabled/claimed). Both groups use
 * the shared `<ImageUrlGrid>` + `<ImageUrlSlot>` pattern (matching the
 * random-reward template editor's Images tab) so admins see a single
 * thumbnail-led layout across every editor surface.
 */

import { ImageUrlGrid, ImageUrlSlot } from '@/backoffice/retool/shared/ui'
import type { FC } from 'react'
import type {
  ButtonImages,
  OfferImages,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'

/** Props for offer images editor. */
export interface OfferImagesEditorProps {
  index: number
  translationPrefix: string
  images: OfferImages | null
  onChange: (next: OfferImages | null) => void
}

/** Editor for the locked/unlocked/claimed offer image triple. */
export const OfferImagesEditor: FC<OfferImagesEditorProps> = ({ index, translationPrefix, images, onChange }) => {
  const patch = (p: Partial<OfferImages>): void => {
    const base: OfferImages = images ?? {
      locked: null,
      unlocked: null,
      claimed: null,
    }
    const next: OfferImages = { ...base, ...p }
    if (next.locked === null && next.unlocked === null && next.claimed === null) {
      onChange(null)
    } else {
      onChange(next)
    }
  }
  return (
    <ImageUrlGrid
      heading='Offer images'
      description='Required by Figma maps. Shown when the step is locked / unlocked / claimed.'
      data-testid={`chain-item-offer-images-${String(index)}`}
    >
      <ImageUrlSlot
        label='Locked'
        description='Pre-claim state.'
        value={images?.locked}
        translation={{
          translationKey: `${translationPrefix}.images.lockedImageUrl`,
          sourceValue: images?.locked ?? '',
          isUrl: true,
        }}
        onChange={(v) => patch({ locked: v.length > 0 ? v : null })}
        data-testid={`chain-item-image-locked-${String(index)}`}
      />
      <ImageUrlSlot
        label='Unlocked'
        description='Ready-to-claim state.'
        value={images?.unlocked}
        translation={{
          translationKey: `${translationPrefix}.images.unlockedImageUrl`,
          sourceValue: images?.unlocked ?? '',
          isUrl: true,
        }}
        onChange={(v) => patch({ unlocked: v.length > 0 ? v : null })}
        data-testid={`chain-item-image-unlocked-${String(index)}`}
      />
      <ImageUrlSlot
        label='Claimed'
        description='Post-claim state.'
        value={images?.claimed}
        translation={{
          translationKey: `${translationPrefix}.images.claimedImageUrl`,
          sourceValue: images?.claimed ?? '',
          isUrl: true,
        }}
        onChange={(v) => patch({ claimed: v.length > 0 ? v : null })}
        data-testid={`chain-item-image-claimed-${String(index)}`}
      />
    </ImageUrlGrid>
  )
}

/** Props for button images editor. */
export interface ButtonImagesEditorProps {
  index: number
  translationPrefix: string
  images: ButtonImages | null
  onChange: (next: ButtonImages | null) => void
}

/** Returns true when every per-state button image is null. */
function allButtonImagesEmpty(v: ButtonImages): boolean {
  return v.defaultImage === null && v.hover === null && v.active === null && v.disabled === null && v.claimed === null
}

/** Editor for the per-state action-button image set. */
export const ButtonImagesEditor: FC<ButtonImagesEditorProps> = ({ index, translationPrefix, images, onChange }) => {
  const patch = (p: Partial<ButtonImages>): void => {
    const base: ButtonImages = images ?? {
      defaultImage: null,
      hover: null,
      active: null,
      disabled: null,
      claimed: null,
    }
    const next: ButtonImages = { ...base, ...p }
    if (allButtonImagesEmpty(next)) onChange(null)
    else onChange(next)
  }
  return (
    <ImageUrlGrid
      heading='Button images'
      description="Per-state artwork for the step's action button."
      data-testid={`chain-item-button-images-${String(index)}`}
    >
      <ImageUrlSlot
        label='Default'
        description='Resting state.'
        value={images?.defaultImage}
        translation={{
          translationKey: `${translationPrefix}.buttonImages.defaultIconUrl`,
          sourceValue: images?.defaultImage ?? '',
          isUrl: true,
        }}
        onChange={(v) => patch({ defaultImage: v.length > 0 ? v : null })}
        data-testid={`chain-item-btn-default-${String(index)}`}
      />
      <ImageUrlSlot
        label='Hover'
        description='Mouse over.'
        value={images?.hover}
        translation={{
          translationKey: `${translationPrefix}.buttonImages.hoverIconUrl`,
          sourceValue: images?.hover ?? '',
          isUrl: true,
        }}
        onChange={(v) => patch({ hover: v.length > 0 ? v : null })}
        data-testid={`chain-item-btn-hover-${String(index)}`}
      />
      <ImageUrlSlot
        label='Active'
        description='Pressed state.'
        value={images?.active}
        translation={{
          translationKey: `${translationPrefix}.buttonImages.activeIconUrl`,
          sourceValue: images?.active ?? '',
          isUrl: true,
        }}
        onChange={(v) => patch({ active: v.length > 0 ? v : null })}
        data-testid={`chain-item-btn-active-${String(index)}`}
      />
      <ImageUrlSlot
        label='Disabled'
        description='Locked state.'
        value={images?.disabled}
        translation={{
          translationKey: `${translationPrefix}.buttonImages.disabledIconUrl`,
          sourceValue: images?.disabled ?? '',
          isUrl: true,
        }}
        onChange={(v) => patch({ disabled: v.length > 0 ? v : null })}
        data-testid={`chain-item-btn-disabled-${String(index)}`}
      />
      <ImageUrlSlot
        label='Claimed'
        description='Already-claimed state.'
        value={images?.claimed}
        translation={{
          translationKey: `${translationPrefix}.buttonImages.claimedIconUrl`,
          sourceValue: images?.claimed ?? '',
          isUrl: true,
        }}
        onChange={(v) => patch({ claimed: v.length > 0 ? v : null })}
        data-testid={`chain-item-btn-claimed-${String(index)}`}
      />
    </ImageUrlGrid>
  )
}
