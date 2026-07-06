/**
 * Inline detail editor for a single ChainOfferItem.
 *
 * Map-item types (mirror prod ApiOfferChainMapItemTypeItem enum and the prod
 * retool COMapItemContentContainer.rsx view-key switch):
 *
 *   - FREE                — reward-engine map item; renders the shared
 *                           <RewardPicker> over the item's draftRewards +
 *                           rewardCodes (orphan codes from load).
 *   - PURCHASE            — single-purchase map item; renders ONE
 *                           <PurchaseOfferPicker max={1}> bound to
 *                           content[0].purchaseOfferTemplateCode. No type
 *                           Select; no list of offers; no "+ Add offer".
 *   - MULTIPLE_PURCHASE   — same UI as PURCHASE; production treats it as an
 *                           all-items template mode and also requires unique
 *                           purchase_offer_template_code values across items.
 *
 * Why no legacy "free fields" view: prod's ChainOffersRewardEngineEnabled
 * configVar is always 'true' in our demo (mock at
 * retool-app/decoded/plugins/state/configVar_ChainOffersRewardEngineEnabled.json).
 * The pre-engine FREE view (direct gc_amount/sc_amount/free_spins inputs on
 * the item) is intentionally not implemented.
 *
 * The per-section UI lives in `ItemEditorSections.tsx`; this file is the
 * orchestrator (header + anchor sidebar + Sections fan-out).
 */

import { SectionAnchors, type SectionAnchor, type SelectOption } from '@/backoffice/retool/shared/ui'
import { type FC } from 'react'
import type { RewardPickerConfig } from '@/backoffice/retool/shared/pickers/rewards-picker'
import type { OfferPickerBridge } from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import type { ChainOfferItem } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ItemErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import { ItemEditorSections } from './ItemEditorSections'
import { itemKindHint, rewardListErrorCount, sectionId } from './itemEditorHelpers'
import styles from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/ChainOfferTemplateEditor.module.css'

/** Picker bridges fed in from the parent editor. PURCHASE / MULTIPLE_PURCHASE
 *  items use `offerPicker`; FREE items use the full `pickerConfig` driving the
 *  shared `<RewardPicker>`. */
export interface ItemEditorPickers {
  offerPicker: OfferPickerBridge
  pickerConfig: RewardPickerConfig
}

/** Props for the inline editor of a single map item. */
export interface ItemEditorProps {
  index: number
  item: ChainOfferItem
  typeOptions: readonly SelectOption[]
  /** Per-item errors, pre-computed by the parent against the active map type
   *  so the figma-map `offerImagesRequired` rule fires correctly. */
  errors: ItemErrors
  pickers: ItemEditorPickers
  showSpreeListItemDetails: boolean
  showFigmaItemImages: boolean
  onPatch: (patch: Partial<ChainOfferItem>) => void
}

/** Inline detail editor for one ChainOfferItem. */
export const ItemEditor: FC<ItemEditorProps> = ({
  index,
  item,
  typeOptions,
  errors,
  pickers,
  showSpreeListItemDetails,
  showFigmaItemImages,
  onPatch,
}) => {
  const anchors = buildItemAnchors(index, item, errors, showSpreeListItemDetails, showFigmaItemImages)
  return (
    <div className={styles.itemEditorRoot} data-testid={`chain-item-editor-${String(index)}`}>
      <ItemEditorHeader item={item} />
      <SectionAnchors anchors={anchors} data-testid={`chain-item-${String(index)}-anchors`} />
      <ItemEditorSections
        index={index}
        item={item}
        typeOptions={typeOptions}
        errors={errors}
        pickers={pickers}
        showSpreeListItemDetails={showSpreeListItemDetails}
        showFigmaItemImages={showFigmaItemImages}
        onPatch={onPatch}
      />
    </div>
  )
}

/** Header row showing the item position, name, and a kind-specific hint. */
const ItemEditorHeader: FC<{ item: ChainOfferItem }> = ({ item }) => (
  <header className={styles.itemEditorHeader}>
    <div>
      <h3 className={styles.itemEditorTitle}>
        Item {String(item.position)}
        {item.name.length > 0 ? ` — ${item.name}` : ''}
      </h3>
      <p className={styles.itemEditorSubtitle}>{itemKindHint(item.type)}</p>
    </div>
  </header>
)

/** Build the side-anchor list with per-section error counts. */
function buildItemAnchors(
  index: number,
  item: ChainOfferItem,
  errors: ItemErrors,
  showSpreeListItemDetails: boolean,
  showFigmaItemImages: boolean,
): SectionAnchor[] {
  const basicsErrors = (errors.name !== undefined ? 1 : 0) + (errors.type !== undefined ? 1 : 0)
  const offersErrors =
    (errors.freeOfferRequired !== undefined ? 1 : 0) +
    (errors.purchaseOfferRequired !== undefined ? 1 : 0) +
    (errors.purchaseOfferDuplicate !== undefined ? 1 : 0) +
    rewardListErrorCount(errors)
  const imagesErrors = errors.offerImagesRequired !== undefined ? 1 : 0
  const offersLabel = item.type === 'FREE' ? 'Rewards' : 'Purchase offer'
  const anchors: SectionAnchor[] = [
    {
      id: sectionId(index, 'basics'),
      label: 'Basics',
      errorCount: basicsErrors,
    },
    {
      id: sectionId(index, 'offers'),
      label: offersLabel,
      errorCount: offersErrors,
    },
  ]
  if (showSpreeListItemDetails) {
    anchors.splice(1, 0, {
      id: sectionId(index, 'display'),
      label: 'Display text',
    })
    anchors.push({ id: sectionId(index, 'icons'), label: 'Icons' })
  }
  if (showFigmaItemImages) {
    anchors.push(
      {
        id: sectionId(index, 'images'),
        label: 'Offer images',
        errorCount: imagesErrors,
      },
      { id: sectionId(index, 'buttons'), label: 'Button images' },
    )
  }
  return anchors
}
