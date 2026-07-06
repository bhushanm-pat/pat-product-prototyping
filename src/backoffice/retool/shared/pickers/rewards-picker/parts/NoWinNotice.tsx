import type { FC } from 'react'
import styles from '@/backoffice/retool/shared/pickers/rewards-picker/RewardPicker.module.css'
import { FormCard } from './FormCard'

/** Props for the no-win notice. */
export interface NoWinNoticeProps {
  onRemove: () => void
}

/** Accordion card for the no-win (loss) state — informational, no inputs. */
export const NoWinNotice: FC<NoWinNoticeProps> = ({ onRemove }) => (
  <FormCard type='no_win' summary='Loss state' onRemove={onRemove} defaultOpen>
    <p className={styles.noWinNotice} data-testid='reward-no-win-notice'>
      No-Win is a loss state used inside random-reward prize tables. It cannot be combined with any other reward type.
    </p>
  </FormCard>
)
