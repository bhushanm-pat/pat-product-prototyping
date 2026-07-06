import type { FC } from 'react'
import { Checkbox, Input } from '@/backoffice/retool/shared/ui'
import type { ScCoinReward } from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import type { RewardErrors } from '@/backoffice/retool/shared/pickers/rewards-picker/validation'
import styles from '@/backoffice/retool/shared/pickers/rewards-picker/RewardPicker.module.css'
import { fieldSummary, hasMessage } from './formSummary'
import { FormCard } from './FormCard'
import { InlineField } from './InlineField'

/** Props for the SC amount form. */
export interface ScCoinFormProps {
  reward: ScCoinReward
  errors: RewardErrors | undefined
  scMax: number
  /** When true, render the SC Bonus checkbox. Mirrors prod SCFormScBonus
   *  hidden gate: `ShowScBonus.value || BRAND_NAME==='cashclash'`. */
  showScBonus: boolean
  onChange: (next: ScCoinReward) => void
  onRemove: () => void
}

/** Sweeps-coin reward form — decimal amount input. Mirrors prod SCInput. */
export const ScCoinForm: FC<ScCoinFormProps> = ({ reward, errors, scMax, showScBonus, onChange, onRemove }) => {
  const hasError = hasMessage(errors?.scAmount)
  return (
    <FormCard
      type='sc_coin'
      summary={fieldSummary(reward.scAmount, errors?.scAmount)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={reward.scAmount.length === 0}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='SC amount' hint={`Decimal 0.10–${String(scMax)} (two decimals)`} error={errors?.scAmount}>
          <Input
            data-testid='reward-sc-amount'
            value={reward.scAmount}
            placeholder='0.10'
            error={errors?.scAmount}
            onChange={(e) => onChange({ ...reward, scAmount: e.target.value })}
          />
        </InlineField>
        {showScBonus && (
          <Checkbox
            data-testid='reward-sc-bonus'
            label='SC Bonus'
            checked={reward.scBonus === true}
            onChange={(e) => onChange({ ...reward, scBonus: e.target.checked })}
          />
        )}
      </div>
    </FormCard>
  )
}
