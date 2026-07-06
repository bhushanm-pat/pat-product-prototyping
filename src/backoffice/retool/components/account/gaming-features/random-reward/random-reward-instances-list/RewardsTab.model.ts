import { rowNumber } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-catalog-pickers'
import type {
  AccountFeaturePayload,
  FeatureRow,
} from '@/backoffice/retool/components/account/gaming-features/common/types'

/** Return whether a selected random-reward template can be assigned. */
export function canCreateRandomRewardInstance(templateCode: string, selected: FeatureRow | undefined): boolean {
  if (templateCode.length === 0 || selected === undefined || selected.isAvailable === false) return false
  return rowNumber(selected, 'id') > 0
}

/** Build CreateRandomRewardInstanceRequest payload for an account assignment. */
export function buildRandomRewardCreatePayload({
  accountId,
  selected,
  requestId,
}: {
  accountId: number
  selected: FeatureRow | undefined
  requestId: string
}): AccountFeaturePayload | null {
  const rewardTemplateId = rowNumber(selected, 'id')
  if (rewardTemplateId <= 0) return null
  return {
    accountId,
    rewardTemplateId,
    requestId,
  }
}
