import { useMemo, type FC } from 'react'
import { Input } from '@/backoffice/retool/shared/ui'
import {
  PurchaseOfferPicker,
  type OfferPickerBridge,
  type OfferPickerFilter,
} from '@/backoffice/retool/shared/pickers/purchase-offer-picker'
import type { PurchaseOfferReward } from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import type { RewardErrors } from '@/backoffice/retool/shared/pickers/rewards-picker/validation'
import styles from '@/backoffice/retool/shared/pickers/rewards-picker/RewardPicker.module.css'
import { fieldSummary, hasMessage } from './formSummary'
import { FormCard } from './FormCard'
import { InlineField } from './InlineField'
import { parseNullableIntegerInput } from './numberInput'

/** Filter imposed on the embedded picker. Purchase-offer reward rows must
 *  point at an `offer_templates` row of type `reward` and with `active =
 *  true` — same as the legacy dropdown's WHERE clause. */
const REWARD_FILTER: OfferPickerFilter = { type: 'reward', active: true }
const DISCOUNT_MIN = 1
const DISCOUNT_MAX = 1000

/** Stable empty-array reference to avoid re-rendering the picker on every
 *  parent render when `reward.offerCode` is empty. */
const EMPTY_CODES: readonly string[] = []

/** Props for the purchase-offer reward form. */
export interface PurchaseOfferFormProps {
  reward: PurchaseOfferReward
  errors: RewardErrors | undefined
  offerPicker: OfferPickerBridge
  onChange: (next: PurchaseOfferReward) => void
  onRemove: () => void
}

/** Purchase-offer reward form — offer-picker modal + optional discount. */
export const PurchaseOfferForm: FC<PurchaseOfferFormProps> = ({ reward, errors, offerPicker, onChange, onRemove }) => {
  const hasError = hasMessage(errors?.offerCode) || hasMessage(errors?.discount)
  const filter = useMemo(() => REWARD_FILTER, [])
  const known = offerPicker.knownByCode.get(reward.offerCode)
  const offerTitle = known?.title ?? (reward.offerCode.length > 0 ? reward.offerCode : '')
  return (
    <FormCard
      type='purchase_offer'
      summary={fieldSummary(offerTitle, errors?.offerCode ?? errors?.discount)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={reward.offerCode.length === 0}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='Offer template' error={errors?.offerCode}>
          <PurchaseOfferPicker
            data-testid='reward-po-offer'
            filter={filter}
            bridge={offerPicker}
            max={1}
            value={reward.offerCode.length > 0 ? [reward.offerCode] : EMPTY_CODES}
            error={errors?.offerCode}
            onChange={(next) => onChange({ ...reward, offerCode: next[0] ?? '' })}
          />
        </InlineField>
        <InlineField label='Discount' hint='Integer 1–1000; leave empty for none' error={errors?.discount}>
          <Input
            data-testid='reward-po-discount'
            type='number'
            min={DISCOUNT_MIN}
            max={DISCOUNT_MAX}
            step={1}
            value={reward.discount ?? ''}
            error={errors?.discount}
            onChange={(e) => {
              const v = e.target.value
              onChange({
                ...reward,
                discount: parseNullableIntegerInput(v),
              })
            }}
          />
        </InlineField>
      </div>
    </FormCard>
  )
}
