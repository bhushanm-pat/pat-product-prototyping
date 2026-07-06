import { buildStaticInitialPickerParams } from '@/backoffice/retool/shared/pickers/common'
import type { RandomRewardPrizeTablePickerParams } from './types'

/** Initial server-side params for a fresh prize-table picker modal open. */
export const buildRandomRewardPrizeTablePickerParams: () => RandomRewardPrizeTablePickerParams =
  buildStaticInitialPickerParams('name')
