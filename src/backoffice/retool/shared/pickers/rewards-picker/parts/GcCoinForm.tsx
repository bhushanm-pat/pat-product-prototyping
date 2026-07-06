import type { FC } from 'react'
import { Input } from '@/backoffice/retool/shared/ui'
import type { GcCoinReward } from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import type { RewardErrors } from '@/backoffice/retool/shared/pickers/rewards-picker/validation'
import { fieldSummary, hasMessage } from './formSummary'
import { FormCard } from './FormCard'
import { InlineField } from './InlineField'

/** Props for the GC amount form. */
export interface GcCoinFormProps {
  reward: GcCoinReward
  errors: RewardErrors | undefined
  gcMax: number
  onChange: (next: GcCoinReward) => void
  onRemove: () => void
}

/** Gold-coin reward form — single integer input. Mirrors prod GCInput. */
export const GcCoinForm: FC<GcCoinFormProps> = ({ reward, errors, gcMax, onChange, onRemove }) => {
  const hasError = hasMessage(errors?.gcAmount)
  return (
    <FormCard
      type='gc_coin'
      summary={fieldSummary(reward.gcAmount, errors?.gcAmount)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={reward.gcAmount.length === 0}
    >
      <InlineField label='GC amount' hint={`Integer 1–${String(gcMax)}`} error={errors?.gcAmount}>
        <Input
          data-testid='reward-gc-amount'
          value={reward.gcAmount}
          placeholder='1000'
          error={errors?.gcAmount}
          onChange={(e) => onChange({ ...reward, gcAmount: e.target.value })}
        />
      </InlineField>
    </FormCard>
  )
}
