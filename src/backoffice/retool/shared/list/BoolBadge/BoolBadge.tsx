import type { FC } from 'react'
import { Badge } from '@/backoffice/retool/shared/ui'

/** Visual tones available for the truthy state of a `<BoolBadge>`. */
export type BoolBadgeYesTone = 'success' | 'warning' | 'info' | 'danger' | 'neutral'

/** Props for the shared Yes/No status badge used in list columns. */
export interface BoolBadgeProps {
  /** Backing boolean — toggles between the labelled tones. */
  value: boolean
  /**
   * Tone applied when `value === true`. Defaults to `success`. The falsy
   * state always renders the `neutral` tone with the `No` label.
   */
  yesTone?: BoolBadgeYesTone
  /** Stable test selector — required by the project lint rule. */
  'data-testid': string
}

/**
 * Yes/No status pill — collapses the 8-copy `renderBoolBadge` helper
 * declared verbatim across every list-page columns file. Use it from a
 * `<ListColumn render>` callback.
 */
export const BoolBadge: FC<BoolBadgeProps> = ({ value, yesTone = 'success', 'data-testid': testid }) => (
  <Badge tone={value ? yesTone : 'neutral'} size='sm' data-testid={testid}>
    {value ? 'Yes' : 'No'}
  </Badge>
)
