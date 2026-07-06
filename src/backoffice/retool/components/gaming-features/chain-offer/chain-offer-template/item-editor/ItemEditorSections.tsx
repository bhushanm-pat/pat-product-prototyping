import {
  Banner,
  Field,
  FieldGrid,
  Input,
  SectionAnchorTarget,
  Select,
  type SelectOption,
} from '@/backoffice/retool/shared/ui'
import { type FC } from 'react'
import { RewardPicker, type Reward, type RewardPickerConfig } from '@/backoffice/retool/shared/pickers/rewards-picker'
import {
  PurchaseOfferPicker,
  type OfferPickerBridge,
  type OfferPickerFilter,
} from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import {
  blankOffer,
  type ChainOfferItem,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ItemErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import { switchItemTypePatch } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/itemTypeMode'
import { ButtonImagesSection, DisplaySection, IconsSection, OfferImagesSection } from './ItemVisualSections'
import { sectionId } from './itemEditorHelpers'

/** Filter for the purchase-offer picker — matches prod's
 *  GetPaymentOfferOptionsQuery (reward-type purchase offers, active only). */
const PURCHASE_OFFER_FILTER: OfferPickerFilter = {
  type: 'reward',
  active: true,
}

const EMPTY_PURCHASE_VALUE: readonly string[] = []

/** Shared props for sub-section components inside one map item. */
interface ItemPartProps {
  index: number
  item: ChainOfferItem
  onPatch: (patch: Partial<ChainOfferItem>) => void
}

/** Props for the full per-item sections orchestrator. */
interface ItemSectionsProps extends ItemPartProps {
  typeOptions: readonly SelectOption[]
  errors: ItemErrors
  pickers: {
    offerPicker: OfferPickerBridge
    pickerConfig: RewardPickerConfig
  }
  showSpreeListItemDetails: boolean
  showFigmaItemImages: boolean
}

/** Renders the sections for one map-item. */
export const ItemEditorSections: FC<ItemSectionsProps> = ({
  index,
  item,
  typeOptions,
  errors,
  pickers,
  showSpreeListItemDetails,
  showFigmaItemImages,
  onPatch,
}) => (
  <>
    <BasicsSection index={index} item={item} typeOptions={typeOptions} errors={errors} onPatch={onPatch} />
    {showSpreeListItemDetails && <DisplaySection index={index} item={item} onPatch={onPatch} />}
    <OffersSection index={index} item={item} errors={errors} pickers={pickers} onPatch={onPatch} />
    {showSpreeListItemDetails && <IconsSection index={index} item={item} onPatch={onPatch} />}
    {showFigmaItemImages && (
      <>
        <OfferImagesSection
          index={index}
          item={item}
          errors={errors}
          images={item.images}
          onChange={(next) => onPatch({ images: next })}
        />
        <ButtonImagesSection
          index={index}
          item={item}
          images={item.buttonImages}
          onChange={(next) => onPatch({ buttonImages: next })}
        />
      </>
    )}
  </>
)

/** Props for the basics section (name + type). */
interface BasicsSectionProps {
  index: number
  item: ChainOfferItem
  typeOptions: readonly SelectOption[]
  errors: ItemErrors
  onPatch: (patch: Partial<ChainOfferItem>) => void
}

/** Basics section — internal name and item type Select. */
const BasicsSection: FC<BasicsSectionProps> = (p) => (
  <SectionAnchorTarget
    anchorId={sectionId(p.index, 'basics')}
    title='Basics'
    description='What this step is called and how players claim it.'
    data-testid={`chain-item-${String(p.index)}-section-basics`}
  >
    <FieldGrid>
      <Field label='Item name' error={p.errors.name}>
        <Input
          data-testid={`chain-item-name-${String(p.index)}`}
          value={p.item.name}
          placeholder='e.g. Step 1 — Daily Bonus'
          error={p.errors.name}
          onChange={(e) => p.onPatch({ name: e.target.value })}
        />
      </Field>
      <Field label='Type' error={p.errors.type}>
        <Select
          data-testid={`chain-item-type-${String(p.index)}`}
          options={p.typeOptions}
          value={p.item.type}
          error={p.errors.type}
          onChange={(e) => p.onPatch(switchItemTypePatch(p.item, e.target.value))}
        />
      </Field>
    </FieldGrid>
  </SectionAnchorTarget>
)

/** Props for the offers section (free rewards or purchase offer). */
interface OffersSectionProps {
  index: number
  item: ChainOfferItem
  errors: ItemErrors
  pickers: {
    offerPicker: OfferPickerBridge
    pickerConfig: RewardPickerConfig
  }
  onPatch: (patch: Partial<ChainOfferItem>) => void
}

/** Offers section — branches into FREE rewards or a purchase-offer picker. */
const OffersSection: FC<OffersSectionProps> = ({ index, item, errors, pickers, onPatch }) => {
  const isFree = item.type === 'FREE'
  return (
    <SectionAnchorTarget
      anchorId={sectionId(index, 'offers')}
      title={isFree ? 'Rewards' : 'Purchase offer'}
      description={
        isFree
          ? 'Reward atoms granted when this step is claimed.'
          : 'Pick exactly one purchase offer template — the player must buy this offer to advance.'
      }
      data-testid={`chain-item-${String(index)}-section-offers`}
    >
      {errors.freeOfferRequired !== undefined && (
        <Banner data-testid={`chain-item-free-banner-${String(index)}`}>{errors.freeOfferRequired}</Banner>
      )}
      {isFree ? (
        <FreeRewardsBlock
          index={index}
          item={item}
          errors={errors}
          pickerConfig={pickers.pickerConfig}
          onPatch={onPatch}
        />
      ) : (
        <PurchaseOfferBlock
          index={index}
          item={item}
          errors={errors}
          offerPicker={pickers.offerPicker}
          onPatch={onPatch}
        />
      )}
    </SectionAnchorTarget>
  )
}

/** Props for the FREE-item rewards block. */
interface FreeRewardsBlockProps {
  index: number
  item: ChainOfferItem
  errors: ItemErrors
  pickerConfig: RewardPickerConfig
  onPatch: (patch: Partial<ChainOfferItem>) => void
}

/** FREE-item block: renders the shared RewardPicker over draftRewards. */
const FreeRewardsBlock: FC<FreeRewardsBlockProps> = ({ index, item, errors, pickerConfig, onPatch }) => (
  <>
    {item.rewardCodes.length > 0 && (
      <Banner data-testid={`chain-item-${String(index)}-pending-codes`}>
        {String(item.rewardCodes.length)} reward
        {item.rewardCodes.length === 1 ? '' : 's'} referenced by code only (detail lookup did not return a matching
        row). Saving preserves the reference; remove below to unlink.
      </Banner>
    )}
    <RewardPicker
      data-testid={`chain-item-${String(index)}-reward-picker`}
      value={item.draftRewards}
      onChange={(next: Reward[]) => onPatch({ draftRewards: next })}
      errors={errors.rewardErrors}
      config={pickerConfig}
    />
  </>
)

/** Props for the PURCHASE/MULTIPLE_PURCHASE picker block. */
interface PurchaseOfferBlockProps {
  index: number
  item: ChainOfferItem
  errors: ItemErrors
  offerPicker: OfferPickerBridge
  onPatch: (patch: Partial<ChainOfferItem>) => void
}

/** PURCHASE-item block: single-select PurchaseOfferPicker. */
const PurchaseOfferBlock: FC<PurchaseOfferBlockProps> = ({ index, item, errors, offerPicker, onPatch }) => {
  const head = item.content[0]
  const code =
    head !== undefined && head.purchaseOfferTemplateCode !== null && head.purchaseOfferTemplateCode.length > 0
      ? head.purchaseOfferTemplateCode
      : null
  const value = code !== null ? [code] : EMPTY_PURCHASE_VALUE
  const tid = `chain-item-${String(index)}-purchase-offer`
  const errorMsg = errors.purchaseOfferRequired ?? errors.purchaseOfferDuplicate
  return (
    <Field label='Purchase offer template (Reward type only)' error={errorMsg}>
      <PurchaseOfferPicker
        data-testid={tid}
        filter={PURCHASE_OFFER_FILTER}
        bridge={offerPicker}
        max={1}
        value={value}
        error={errorMsg}
        onChange={(next) => {
          const picked = next[0] ?? ''
          const seed = blankOffer('PURCHASE_OFFER')
          seed.purchaseOfferTemplateCode = picked.length > 0 ? picked : null
          if (head !== undefined) {
            seed.id = head.id ?? null
            seed.code = head.code ?? null
          }
          onPatch({ content: [seed] })
        }}
      />
    </Field>
  )
}
