import type { FC } from 'react'
import { Input } from '@/backoffice/retool/shared/ui'
import type { CrossBrandReward } from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import type { RewardErrors } from '@/backoffice/retool/shared/pickers/rewards-picker/validation'
import styles from '@/backoffice/retool/shared/pickers/rewards-picker/RewardPicker.module.css'
import { fieldSummary, hasMessage } from './formSummary'
import { FormCard } from './FormCard'
import { InlineField } from './InlineField'

/** Props for the cross-brand reward form. */
export interface CrossBrandFormProps {
  reward: CrossBrandReward
  errors: RewardErrors | undefined
  onChange: (next: CrossBrandReward) => void
  onRemove: () => void
}

/** Cross-brand reward form — linkedBrand + linkedCode. */
export const CrossBrandForm: FC<CrossBrandFormProps> = ({ reward, errors, onChange, onRemove }) => {
  const hasError = hasMessage(errors?.linkedBrand) || hasMessage(errors?.linkedCode)
  const joined = [reward.linkedBrand, reward.linkedCode].filter((s) => s.length > 0).join(' · ')
  return (
    <FormCard
      type='cross_brand'
      summary={fieldSummary(joined, errors?.linkedBrand ?? errors?.linkedCode)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={reward.linkedBrand.length === 0 || reward.linkedCode.length === 0}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='Linked brand' error={errors?.linkedBrand}>
          <Input
            data-testid='reward-cb-brand'
            value={reward.linkedBrand}
            placeholder='other-brand'
            maxLength={255}
            error={errors?.linkedBrand}
            onChange={(e) => onChange({ ...reward, linkedBrand: e.target.value })}
          />
        </InlineField>
        <InlineField label='Linked code' error={errors?.linkedCode}>
          <Input
            data-testid='reward-cb-code'
            value={reward.linkedCode}
            placeholder='code-on-other-brand'
            maxLength={255}
            error={errors?.linkedCode}
            onChange={(e) => onChange({ ...reward, linkedCode: e.target.value })}
          />
        </InlineField>
      </div>
    </FormCard>
  )
}
