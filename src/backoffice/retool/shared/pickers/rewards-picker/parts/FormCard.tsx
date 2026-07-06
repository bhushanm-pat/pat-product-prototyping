import type { FC, ReactNode } from 'react'
import { CollapsibleCard } from '@/backoffice/retool/shared/ui'
import { REWARD_TYPE_INFO, type RewardType } from '@/backoffice/retool/shared/pickers/rewards-picker/types'

/** Props for the per-type accordion wrapper. */
export interface FormCardProps {
  type: RewardType
  summary?: ReactNode
  hasError?: boolean
  /** Kept for backward-compat with callers; the new UX removes a type via
   *  its ToggleChip rather than a per-card remove button, so this handler
   *  is accepted but never surfaced inside the card. */
  onRemove?: () => void
  defaultOpen?: boolean
  /** When true, the card spans the full rewards grid row. */
  full?: boolean
  children: ReactNode
}

/**
 * FormCard — per-reward-type collapsible card. Thin adapter over the shared
 * `CollapsibleCard` primitive so the rewards picker and every ad-hoc reward
 * surface share one collapse contract.
 */
export const FormCard: FC<FormCardProps> = ({
  type,
  summary,
  hasError = false,
  defaultOpen = true,
  full = false,
  children,
}) => {
  const info = REWARD_TYPE_INFO[type]
  return (
    <CollapsibleCard
      data-testid={`reward-form-${type}`}
      title={info.label}
      summary={summary}
      hasError={hasError}
      errorText={summary}
      defaultOpen={hasError || defaultOpen}
      full={full}
    >
      {children}
    </CollapsibleCard>
  )
}
