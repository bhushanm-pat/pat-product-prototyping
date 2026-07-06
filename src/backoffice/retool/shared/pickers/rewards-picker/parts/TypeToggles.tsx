import type { FC } from 'react'
import { ToggleChipGroup, type ToggleChipOption } from '@/backoffice/retool/shared/ui'
import {
  isRewardType,
  REWARD_TYPE_INFO,
  type RewardType,
} from '@/backoffice/retool/shared/pickers/rewards-picker/types'

/** Props for the type-toggle button strip. */
export interface TypeTogglesProps {
  visibleTypes: readonly RewardType[]
  activeTypes: ReadonlySet<RewardType>
  disabledTypes: ReadonlySet<RewardType>
  onToggle: (type: RewardType) => void
}

/**
 * Toggle-chip strip — renders each visible reward type as a pill chip via
 * the shared `ToggleChipGroup` primitive. Active state = at least one reward
 * of that type exists; disabled state = exclusivity rule blocks toggling
 * the type on.
 */
export const TypeToggles: FC<TypeTogglesProps> = ({ visibleTypes, activeTypes, disabledTypes, onToggle }) => {
  const options: readonly ToggleChipOption[] = visibleTypes.map((t) => {
    const pressed = activeTypes.has(t)
    return {
      key: t,
      label: REWARD_TYPE_INFO[t].label,
      disabled: disabledTypes.has(t) && !pressed,
    }
  })
  const selected = visibleTypes.filter((t) => activeTypes.has(t))
  const onGroupChange = (nextKeys: readonly string[]): void => {
    const before = new Set(selected)
    const after = new Set(nextKeys)
    const added = nextKeys.find((key): key is RewardType => isRewardType(key) && !before.has(key))
    const toggled = added ?? selected.find((key) => !after.has(key))
    if (toggled === undefined) return
    onToggle(toggled)
  }
  return (
    <ToggleChipGroup
      data-testid='reward-toggle'
      options={options}
      value={selected}
      onChange={onGroupChange}
      hideDots
      help='Select one or more reward types. Each opens its own configuration block below.'
    />
  )
}
