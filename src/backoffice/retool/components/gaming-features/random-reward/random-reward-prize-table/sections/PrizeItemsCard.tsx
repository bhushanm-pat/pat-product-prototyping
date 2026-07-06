import { leadingIndex, MasterDetailSection } from '@/backoffice/retool/shared/editor'
import type { RewardPickerConfig } from '@/backoffice/retool/shared/pickers/rewards-picker'
import { Button, DistributionBar, Select } from '@/backoffice/retool/shared/ui'
import { useCallback, useState, type FC, type ReactNode } from 'react'
import {
  addItem,
  equalize,
  equalizeRemainingInto,
  generateRandomPrizeTable,
  MAX_PRIZE_ITEMS,
  MIN_PRIZE_ITEMS,
  normalizeToHundred,
  remainingForItem,
  removeItemAt,
  swapAt,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/helpers'
import { PrizeItemDetail } from './PrizeItemRow'
import type { PrizeItem } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/types'
import type { PrizeTableErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/validation/validation'
import {
  buildSegments,
  hasPrizeTableContent,
  itemHasError,
  parseRandomCount,
  prizeMasterTitle,
  prizeRewardSubtitle,
  RANDOM_COUNT_OPTIONS,
} from './PrizeItemsCard.model'

/** Prompt shape used to confirm destructive "Generate random" regeneration. */
export type RegenPrompt = (req: {
  title?: string
  message?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'warning' | 'danger' | 'neutral'
}) => Promise<boolean>

/** Props for the prize-items section — items + errors + picker config + change and regen-confirm handlers. */
export interface PrizeItemsSectionProps {
  items: PrizeItem[]
  errors: PrizeTableErrors
  pickerConfig: RewardPickerConfig
  onItemsChange: (next: PrizeItem[]) => void
  askRegen: RegenPrompt
}

/**
 * Prize-items section — renders the canonical `MasterDetailSection`: a
 * toolbar (Equalize / Normalize / Random) in the head actions slot, a
 * `DistributionBar` rendered in the `beforeList` slot, and a flush
 * master-detail rail + pane filling the section body.
 */
export const PrizeItemsSection: FC<PrizeItemsSectionProps> = ({
  items,
  errors,
  pickerConfig,
  onItemsChange,
  askRegen,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0)
  const safeIdx = Math.min(selectedIdx, Math.max(0, items.length - 1))
  const remaining = remainingForItem(items, safeIdx)
  const onEqualizeRemaining = useCallback(
    (i: number) => onItemsChange(equalizeRemainingInto(items, i)),
    [items, onItemsChange],
  )
  const handlers = makeListHandlers(items, onItemsChange, setSelectedIdx)
  const renderDetail = (it: PrizeItem, i: number): ReactNode => (
    <PrizeItemDetail
      item={it}
      index={i}
      errors={errors.perItem.get(i)}
      pickerConfig={pickerConfig}
      remainingForThis={i === safeIdx ? remaining : 0}
      onPatch={(patch) => handlers.patch(i, patch)}
      onEqualizeRemaining={onEqualizeRemaining}
    />
  )

  return (
    <MasterDetailSection<PrizeItem>
      sectionTestid='editor-section-prize-items'
      data-testid='prize-item'
      title='Prize items'
      subtitle='Users draw one of these items per mini-game (e.g., wheel spin). Win probabilities must sum to 100%.'
      actions={<ItemsToolbar items={items} onItemsChange={onItemsChange} askRegen={askRegen} />}
      errorMessage={errors.list !== undefined && errors.list.length > 0 ? errors.list : undefined}
      errorMessageTestid='prize-table-list-error'
      beforeList={
        <DistributionBar
          data-testid='prize-table-distribution'
          aria-label='Win probability distribution across prize items'
          total={100}
          segments={buildSegments(items)}
          activeId={String(safeIdx)}
          onSelect={(id) => setSelectedIdx(Number(id))}
        />
      }
      items={items}
      selectedIndex={safeIdx}
      onSelect={setSelectedIdx}
      onAdd={handlers.add}
      onRemove={handlers.remove}
      onMove={handlers.move}
      maxItems={MAX_PRIZE_ITEMS}
      minItems={MIN_PRIZE_ITEMS}
      masterTitle='Prize items'
      addLabel='+ Add item'
      emptyMessage='Add at least two prize items.'
      renderRow={(it, i) => renderPrizeRow(it, i, errors)}
      renderDetail={renderDetail}
    />
  )
}

/** Imperative handlers for the prize-items list-detail master pane. */
interface ListHandlers {
  add: () => void
  remove: (i: number) => void
  move: (from: number, to: number) => void
  patch: (i: number, patch: Partial<PrizeItem>) => void
}

/** Build add/remove/move/patch callbacks that drive the prize-items list. */
function makeListHandlers(
  items: PrizeItem[],
  onItemsChange: (next: PrizeItem[]) => void,
  setSelectedIdx: (fn: (prev: number) => number) => void,
): ListHandlers {
  return {
    add: () => {
      onItemsChange(addItem(items))
      setSelectedIdx(() => items.length)
    },
    remove: (i) => {
      onItemsChange(removeItemAt(items, i))
      setSelectedIdx((prev) => Math.max(0, Math.min(prev, items.length - 2)))
    },
    move: (from, to) => {
      onItemsChange(swapAt(items, from, to))
      setSelectedIdx(() => to)
    },
    patch: (i, patch) => {
      const next = items.slice()
      const item = items[i]
      if (item === undefined) return
      next[i] = { ...item, ...patch }
      onItemsChange(next)
    },
  }
}

/** Project a prize item into the master-row presentation contract. */
function renderPrizeRow(
  it: PrizeItem,
  i: number,
  errors: PrizeTableErrors,
): {
  leading: ReactNode
  title: string
  subtitle: string
  trailing: ReactNode
  hasError: boolean
} {
  return {
    leading: leadingIndex(i),
    title: prizeMasterTitle(it, i),
    subtitle: prizeRewardSubtitle(it),
    trailing: `${it.probability.toFixed(3)}%`,
    hasError: itemHasError(errors.perItem.get(i)),
  }
}

/** Props for the toolbar above the prize-items list (random-N picker). */
interface ItemsToolbarProps {
  items: PrizeItem[]
  onItemsChange: (next: PrizeItem[]) => void
  askRegen: RegenPrompt
}

/** Toolbar with "Random N items" generator above the prize-items list. */
const ItemsToolbar: FC<ItemsToolbarProps> = ({ items, onItemsChange, askRegen }) => {
  const hasContent = hasPrizeTableContent(items)

  // The Select shows the placeholder again after each pick; track the value
  // separately so re-picking the same N still fires the change handler.
  const [pickerValue, setPickerValue] = useState('')

  const onPickRandomCount = useCallback(
    (raw: string) => {
      setPickerValue('')
      const count = parseRandomCount(raw)
      if (count === null) return
      if (!hasContent) {
        onItemsChange(generateRandomPrizeTable(count))
        return
      }
      void askRegen({
        title: 'Replace the current items?',
        message: 'Generating a random table will discard your current items and rewards. This cannot be undone.',
        confirmLabel: 'Replace with random',
        cancelLabel: 'Keep current',
        tone: 'warning',
      }).then((ok) => {
        if (ok) onItemsChange(generateRandomPrizeTable(count))
      })
    },
    [hasContent, onItemsChange, askRegen],
  )

  return (
    <>
      <Button
        data-testid='prize-table-equalize'
        variant='secondary'
        title='Set every item to an equal share of 100%.'
        onClick={() => onItemsChange(equalize(items))}
      >
        Equalize
      </Button>
      <Button
        data-testid='prize-table-normalize'
        variant='secondary'
        title='Rescale the current probabilities so they sum to exactly 100%.'
        onClick={() => onItemsChange(normalizeToHundred(items))}
      >
        Normalize to 100%
      </Button>
      <Select
        data-testid='prize-table-random-count'
        options={RANDOM_COUNT_OPTIONS}
        placeholder='Random items…'
        value={pickerValue}
        title={`Seed a random table with plausible GC rewards. Pick how many items (${String(MIN_PRIZE_ITEMS)}–${String(MAX_PRIZE_ITEMS)}).`}
        onChange={(e) => onPickRandomCount(e.target.value)}
      />
    </>
  )
}
