import {
  Banner,
  Field,
  FieldGrid,
  ImageUrlGrid,
  ImageUrlSlot,
  Input,
  SectionAnchorTarget,
  Textarea,
} from '@/backoffice/retool/shared/ui'
import { readNullableString } from '@/backoffice/retool/shared/retool'
import { type FC } from 'react'
import { ButtonImagesEditor, OfferImagesEditor } from './ItemImageBlocks'
import {
  type ButtonImages,
  type ChainOfferItem,
  type OfferImages,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ItemErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import { sectionId } from './itemEditorHelpers'

const DISPLAY_TITLE_MAX = 256
const DISPLAY_TAGLINE_MAX = 32
const DISPLAY_DESC_MAX = 2000

const itemTranslationPrefix = (item: ChainOfferItem): string => `item[${String(item.id ?? item.code ?? item.position)}]`

interface ItemPartProps {
  index: number
  item: ChainOfferItem
  onPatch: (patch: Partial<ChainOfferItem>) => void
}

/** Display-text section — title, tagline, and description copy. */
export const DisplaySection: FC<ItemPartProps> = (props) => (
  <SectionAnchorTarget
    anchorId={sectionId(props.index, 'display')}
    title='Display text'
    description="Optional copy shown on the step's card."
    data-testid={`chain-item-${String(props.index)}-section-display`}
  >
    <ItemDisplayFields index={props.index} item={props.item} onPatch={props.onPatch} />
  </SectionAnchorTarget>
)

/** Icons section — open/done icon URL slots and background. */
export const IconsSection: FC<ItemPartProps> = (props) => (
  <SectionAnchorTarget
    anchorId={sectionId(props.index, 'icons')}
    title='Icons & background'
    description='Artwork for the open and done state of this step.'
    data-testid={`chain-item-${String(props.index)}-section-icons`}
  >
    <ItemIconFields index={props.index} item={props.item} onPatch={props.onPatch} />
  </SectionAnchorTarget>
)

interface OfferImagesSectionProps {
  index: number
  item: ChainOfferItem
  errors: ItemErrors
  images: OfferImages | null
  onChange: (next: OfferImages | null) => void
}

/** Offer-images section — locked/unlocked/claimed states for Figma maps. */
export const OfferImagesSection: FC<OfferImagesSectionProps> = (props) => (
  <SectionAnchorTarget
    anchorId={sectionId(props.index, 'images')}
    title='Offer images'
    description='Required by Figma maps — shown when the step is locked / unlocked / claimed.'
    data-testid={`chain-item-${String(props.index)}-section-images`}
  >
    {props.errors.offerImagesRequired !== undefined && (
      <Banner data-testid={`chain-item-images-banner-${String(props.index)}`}>
        {props.errors.offerImagesRequired}
      </Banner>
    )}
    <OfferImagesEditor
      index={props.index}
      translationPrefix={itemTranslationPrefix(props.item)}
      images={props.images}
      onChange={props.onChange}
    />
  </SectionAnchorTarget>
)

interface ButtonImagesSectionProps {
  index: number
  item: ChainOfferItem
  images: ButtonImages | null
  onChange: (next: ButtonImages | null) => void
}

/** Button-images section — per-state artwork for the action button. */
export const ButtonImagesSection: FC<ButtonImagesSectionProps> = (props) => (
  <SectionAnchorTarget
    anchorId={sectionId(props.index, 'buttons')}
    title='Button images'
    description="Per-state artwork for the step's action button."
    data-testid={`chain-item-${String(props.index)}-section-buttons`}
  >
    <ButtonImagesEditor
      index={props.index}
      translationPrefix={itemTranslationPrefix(props.item)}
      images={props.images}
      onChange={props.onChange}
    />
  </SectionAnchorTarget>
)

const ItemDisplayFields: FC<ItemPartProps> = ({ index, item, onPatch }) => {
  const prefix = itemTranslationPrefix(item)
  return (
    <FieldGrid>
      <Field
        label='Display title'
        translation={{
          translationKey: `${prefix}.displayTitle`,
          sourceValue: item.displayTitle ?? '',
        }}
      >
        <Input
          data-testid={`chain-item-display-title-${String(index)}`}
          value={item.displayTitle ?? ''}
          maxLength={DISPLAY_TITLE_MAX}
          onChange={(event) =>
            onPatch({
              displayTitle: event.target.value.length > 0 ? event.target.value : null,
            })
          }
        />
      </Field>
      <Field
        label='Display tagline'
        translation={{
          translationKey: `${prefix}.displayTagline`,
          sourceValue: item.displayTagline ?? '',
        }}
      >
        <Input
          data-testid={`chain-item-display-tagline-${String(index)}`}
          value={item.displayTagline ?? ''}
          maxLength={DISPLAY_TAGLINE_MAX}
          onChange={(event) =>
            onPatch({
              displayTagline: event.target.value.length > 0 ? event.target.value : null,
            })
          }
        />
      </Field>
      <Field
        label='Display description'
        translation={{
          translationKey: `${prefix}.displayDescription`,
          sourceValue: item.displayDescription ?? '',
          isMultiline: true,
        }}
      >
        <Textarea
          data-testid={`chain-item-display-description-${String(index)}`}
          value={item.displayDescription ?? ''}
          rows={3}
          maxLength={DISPLAY_DESC_MAX}
          onChange={(event) =>
            onPatch({
              displayDescription: event.target.value.length > 0 ? event.target.value : null,
            })
          }
        />
      </Field>
    </FieldGrid>
  )
}

const ItemIconFields: FC<ItemPartProps> = ({ index, item, onPatch }) => {
  const prefix = itemTranslationPrefix(item)
  return (
    <ImageUrlGrid
      heading='Step icons'
      description='Background and per-state icons for this step.'
      data-testid={`chain-item-icons-${String(index)}`}
    >
      <ImageUrlSlot
        label='Background image'
        description='Behind the step card.'
        value={item.backgroundImageUrl}
        translation={{
          translationKey: `${prefix}.backgroundImageUrl`,
          sourceValue: item.backgroundImageUrl ?? '',
          isUrl: true,
        }}
        onChange={(value) => onPatch({ backgroundImageUrl: readNullableString(value) })}
        data-testid={`chain-item-bg-${String(index)}`}
      />
      <ImageUrlSlot
        label='Small open icon'
        description='Compact unclaimed state.'
        value={item.smallOpenIconUrl}
        translation={{
          translationKey: `${prefix}.smallOpenIconUrl`,
          sourceValue: item.smallOpenIconUrl ?? '',
          isUrl: true,
        }}
        onChange={(value) => onPatch({ smallOpenIconUrl: readNullableString(value) })}
        data-testid={`chain-item-small-open-${String(index)}`}
      />
      <ImageUrlSlot
        label='Large open icon'
        description='Hero unclaimed state.'
        value={item.largeOpenIconUrl}
        translation={{
          translationKey: `${prefix}.largeOpenIconUrl`,
          sourceValue: item.largeOpenIconUrl ?? '',
          isUrl: true,
        }}
        onChange={(value) => onPatch({ largeOpenIconUrl: readNullableString(value) })}
        data-testid={`chain-item-large-open-${String(index)}`}
      />
      <ImageUrlSlot
        label='Small done icon'
        description='Compact claimed state.'
        value={item.smallDoneIconUrl}
        translation={{
          translationKey: `${prefix}.smallDoneIconUrl`,
          sourceValue: item.smallDoneIconUrl ?? '',
          isUrl: true,
        }}
        onChange={(value) => onPatch({ smallDoneIconUrl: readNullableString(value) })}
        data-testid={`chain-item-small-done-${String(index)}`}
      />
      <ImageUrlSlot
        label='Large done icon'
        description='Hero claimed state.'
        value={item.largeDoneIconUrl}
        translation={{
          translationKey: `${prefix}.largeDoneIconUrl`,
          sourceValue: item.largeDoneIconUrl ?? '',
          isUrl: true,
        }}
        onChange={(value) => onPatch({ largeDoneIconUrl: readNullableString(value) })}
        data-testid={`chain-item-large-done-${String(index)}`}
      />
    </ImageUrlGrid>
  )
}
