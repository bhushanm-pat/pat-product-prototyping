import { RewardPicker, type Reward, type RewardPickerConfig } from '@/backoffice/retool/shared/pickers/rewards-picker'
import { Button, CounterHint, Field, Input } from '@/backoffice/retool/shared/ui'
import { type FC } from 'react'
import styles from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/PrizeTableEditor.module.css'
import type { PrizeItem } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/types'
import type { PrizeItemErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/validation/validation'

const ITEM_NAME_MAX = 256
const ITEM_NAME_COUNTER_WARN = 216

/** Props for the per-item detail pane shown beside the master list. */
export interface PrizeItemDetailProps {
  item: PrizeItem
  index: number
  errors: PrizeItemErrors | undefined
  pickerConfig: RewardPickerConfig
  /** Remaining probability the user can push into this item (0..100). When >
   *  0 and the item hasn't absorbed it yet, an "Equalize remaining" affordance
   *  appears next to the probability field. */
  remainingForThis: number
  onPatch: (patch: Partial<PrizeItem>) => void
  onEqualizeRemaining: (index: number) => void
}

/**
 * PrizeItemDetail — right-hand detail pane for the selected prize item.
 * The RewardPicker edits `draftRewards`; the two-phase save flow
 * (see ADR-0003) persists those atoms via `rewardAtomsSave` and splices
 * the returned codes into `rewardCodes` before the feature save RPC fires.
 */
export const PrizeItemDetail: FC<PrizeItemDetailProps> = ({
  item,
  index,
  errors,
  pickerConfig,
  remainingForThis,
  onPatch,
  onEqualizeRemaining,
}) => (
  <section className={styles.pane} data-testid={`prize-item-${String(index)}`}>
    <header className={styles.paneHead}>
      <span className={styles.paneLead}>{item.name.length > 0 ? item.name : `Prize ${String(index + 1)}`}</span>
      <span className={styles.panePath}>
        Editing prize · <strong>#{String(index + 1).padStart(2, '0')}</strong>
      </span>
    </header>
    <div className={styles.paneGrid}>
      <NameField item={item} index={index} errors={errors} onPatch={onPatch} />
      <ProbabilityField
        item={item}
        index={index}
        errors={errors}
        remainingForThis={remainingForThis}
        onPatch={onPatch}
        onEqualizeRemaining={onEqualizeRemaining}
      />
    </div>
    <RewardPicker
      value={item.draftRewards}
      onChange={(next: Reward[]) => onPatch({ draftRewards: next })}
      errors={errors?.rewards}
      config={pickerConfig}
      data-testid={`prize-item-${String(index)}-reward-picker`}
    />
  </section>
)

/** Props for the per-row prize-item name input. */
interface NameFieldProps {
  item: PrizeItem
  index: number
  errors: PrizeItemErrors | undefined
  onPatch: (patch: Partial<PrizeItem>) => void
}

/** Renders the item-name input with counter and validation hint. */
const NameField: FC<NameFieldProps> = ({ item, index, errors, onPatch }) => (
  <Field
    label='Item name'
    error={errors?.name}
    slug={`prize-item-${String(index)}-name`}
    trailing={
      <CounterHint
        length={item.name.length}
        max={ITEM_NAME_MAX}
        warnAt={ITEM_NAME_COUNTER_WARN}
        data-testid={`prize-item-${String(index)}-name-counter`}
      />
    }
    hint='Internal name'
  >
    <Input
      data-testid={`prize-item-${String(index)}-name`}
      value={item.name}
      placeholder='e.g. Silver Prize'
      error={errors?.name}
      maxLength={ITEM_NAME_MAX + 10}
      onChange={(e) => onPatch({ name: e.target.value })}
    />
  </Field>
)

/** Props for the per-row probability input plus equalize action. */
interface ProbabilityFieldProps {
  item: PrizeItem
  index: number
  errors: PrizeItemErrors | undefined
  remainingForThis: number
  onPatch: (patch: Partial<PrizeItem>) => void
  onEqualizeRemaining: (index: number) => void
}

/** Renders the probability percentage input with the take-remaining button. */
const ProbabilityField: FC<ProbabilityFieldProps> = ({
  item,
  index,
  errors,
  remainingForThis,
  onPatch,
  onEqualizeRemaining,
}) => (
  <Field
    label='Win probability'
    error={errors?.probability}
    hint='3-decimal percentage. Probability of user winning this item in a mini-game.'
    trailing='of 100%'
  >
    <div className={styles.probabilityRow}>
      <Input
        data-testid={`prize-item-${String(index)}-probability`}
        type='number'
        step='0.001'
        mono
        suffix='%'
        value={String(item.probability)}
        error={errors?.probability}
        onChange={(e) => {
          const n = parseFloat(e.target.value)
          onPatch({ probability: Number.isFinite(n) ? n : 0 })
        }}
      />
      {remainingForThis > 0.0005 && (
        <Button
          data-testid={`prize-item-${String(index)}-take-remaining`}
          variant='ghost'
          size='sm'
          title={`Add ${remainingForThis.toFixed(3)}% to this item so the table sums to 100%.`}
          onClick={() => onEqualizeRemaining(index)}
        >
          + {remainingForThis.toFixed(3)}%
        </Button>
      )}
    </div>
  </Field>
)
