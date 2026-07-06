import { leadingIndex, MasterDetailSection } from '@/backoffice/retool/shared/editor'
import { Field, Select, type SelectOption } from '@/backoffice/retool/shared/ui'
import type { ConfirmDialogController } from '@/backoffice/retool/shared/retool'
import { useMemo, useState, type FC } from 'react'
import {
  ItemEditor,
  type ItemEditorPickers,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/item-editor/ItemEditor'
import { getMapTypeFeatureKey } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/helpers'
import { itemTypeOptionsFor } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/itemTypeMode'
import type {
  ChainOfferTemplate,
  ChainOfferItem,
  MapType,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type {
  ChainOfferTemplateErrors,
  ItemErrors,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import { hasItemErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/ChainOfferTemplateEditor.module.css'

const EMPTY_ITEM_ERRORS: ItemErrors = {}

/** Props for the Map Items tab. */
export interface MapItemsTabProps {
  items: ChainOfferItem[]
  errors: ChainOfferTemplateErrors
  pickers: ItemEditorPickers
  removeDialog: ConfirmDialogController
  /** Selected map type (template-level). Drives layout rendering + which
   *  artwork is required. Lives here so the player flow type sits next to
   *  the items it shapes. */
  mapType: ChainOfferTemplate['mapType']
  /** Map-type catalog rows. */
  mapTypes: readonly MapType[]
  onChange: (next: ChainOfferItem[]) => void
  onAdd: () => void
  onMove: (from: number, to: number) => void
  onRemove: (index: number) => void
  onPatch: (index: number, patch: Partial<ChainOfferItem>) => void
  /** Patch the template-level mapType. Only the `code` is editable here;
   *  params are managed under the Images & Theme tab. */
  onMapTypeChange: (next: ChainOfferTemplate['mapType']) => void
}

/** Map Items tab — shared MasterDetailSection with ItemEditor in the detail pane. */
export const MapItemsTab: FC<MapItemsTabProps> = ({
  items,
  errors,
  pickers,
  removeDialog,
  mapType,
  mapTypes,
  onAdd,
  onMove,
  onRemove,
  onPatch,
  onMapTypeChange,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0)
  const safeIndex = Math.min(selectedIdx, Math.max(0, items.length - 1))
  const featureKey = getMapTypeFeatureKey(mapTypes, mapType.code)
  const showSpreeListItemDetails = featureKey === 'spree_list'
  const showFigmaItemImages = featureKey === 'figma'

  const onRemoveAsk = (i: number): void => {
    const target = items[i]
    const name = target === undefined || target.name.length === 0 ? `item ${String(i + 1)}` : `"${target.name}"`
    void removeDialog
      .ask({
        title: 'Remove this map item?',
        message: `The step ${name} and all its offers/images will be removed. This cannot be undone.`,
        confirmLabel: 'Remove item',
        cancelLabel: 'Keep it',
        tone: 'warning',
      })
      .then((ok) => {
        if (ok) onRemove(i)
      })
  }

  return (
    <MasterDetailSection<ChainOfferItem>
      flushTop
      sectionTestid='editor-section-items'
      data-testid='chain-item'
      title={`Map items (${String(items.length)})`}
      subtitle='Each item is one step on the chain. Reorder with the arrows, or click a row to edit its details.'
      errorMessage={errors.items}
      errorMessageTestid='chain-items-banner'
      beforeList={
        <MapTypeSelector mapType={mapType} mapTypes={mapTypes} error={errors.mapType} onChange={onMapTypeChange} />
      }
      items={items}
      selectedIndex={safeIndex}
      onSelect={setSelectedIdx}
      onAdd={onAdd}
      onRemove={onRemoveAsk}
      onMove={onMove}
      masterTitle='Map items'
      addLabel='+ Add item'
      emptyMessage='No map items yet. Add one to build a chain.'
      renderRow={(it, i) => ({
        leading: leadingIndex(i),
        title: it.name.length > 0 ? it.name : `(unnamed)`,
        subtitle: buildRowSubtitle(it),
        hasError: rowHasError(errors, i),
      })}
      renderDetail={(it, i) => (
        <ItemEditor
          index={i}
          item={it}
          typeOptions={itemTypeOptionsFor(items, i)}
          errors={errors.itemErrors.get(i) ?? EMPTY_ITEM_ERRORS}
          pickers={pickers}
          showSpreeListItemDetails={showSpreeListItemDetails}
          showFigmaItemImages={showFigmaItemImages}
          onPatch={(patch) => onPatch(i, patch)}
        />
      )}
    />
  )
}

/** Props for the template-level map-type Select. */
interface MapTypeSelectorProps {
  mapType: ChainOfferTemplate['mapType']
  mapTypes: readonly MapType[]
  error: string | undefined
  onChange: (next: ChainOfferTemplate['mapType']) => void
}

/** Renders the map-type Select shown above the map-items list. */
const MapTypeSelector: FC<MapTypeSelectorProps> = ({ mapType, mapTypes, error, onChange }) => {
  const options = useMemo<SelectOption[]>(() => mapTypes.map((m) => ({ value: m.code, label: m.name })), [mapTypes])
  return (
    <div className={styles.mapTypeRow} data-testid='chain-map-type-row'>
      <Field label='Map type' error={error} hint='Drives which map renderer and which images are required.'>
        <Select
          data-testid='chain-map-type'
          options={options}
          placeholder='Select map type'
          value={mapType.code}
          error={error}
          onChange={(e) => onChange({ code: e.target.value, params: mapType.params })}
        />
      </Field>
    </div>
  )
}

/** Compose the subtitle string shown for one map-item row. */
function buildRowSubtitle(it: ChainOfferItem): string {
  if (it.type === 'PURCHASE' || it.type === 'MULTIPLE_PURCHASE') {
    const typeLabel = it.type === 'PURCHASE' ? 'Purchase' : 'Multiple purchase'
    const code = it.content[0]?.purchaseOfferTemplateCode ?? null
    const offerLabel = code !== null && code.length > 0 ? `offer ${code}` : 'no offer set'
    return `${typeLabel} · ${offerLabel}`
  }
  // FREE step: count drafts + persisted reward codes (codes that haven't
  // been hydrated to full reward objects yet).
  const n = it.draftRewards.length + it.rewardCodes.length
  const rewardLabel = n === 0 ? 'no rewards' : `${String(n)} reward${n === 1 ? '' : 's'}`
  return `Free · ${rewardLabel}`
}

/** Returns true when the map item at index carries any validation error. */
function rowHasError(errors: ChainOfferTemplateErrors, index: number): boolean {
  const ie = errors.itemErrors.get(index)
  return ie !== undefined && hasItemErrors(ie)
}
