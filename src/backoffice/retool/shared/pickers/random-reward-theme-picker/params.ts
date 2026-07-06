import { buildInitialPickerParams } from '@/backoffice/retool/shared/pickers/common'
import type { RandomRewardThemePickerFilter, RandomRewardThemePickerParams } from './types'

/** Initial server-side params for a fresh theme picker modal open. */
export function buildRandomRewardThemePickerParams(
  filter: RandomRewardThemePickerFilter,
): RandomRewardThemePickerParams {
  return {
    ...buildInitialPickerParams('name'),
    miniGameTypeId: filter.miniGameTypeId,
  }
}
