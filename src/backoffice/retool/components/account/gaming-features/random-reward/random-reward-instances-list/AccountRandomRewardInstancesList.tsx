import { type FC } from 'react'
import { AccountFeatureSectionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-section-panel'
import type { AccountFeaturesTabProps } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { RewardsTab } from './RewardsTab'

/** AccountRandomRewardInstancesList exposes account-scoped random reward operations. */
export const AccountRandomRewardInstancesList: FC = () => (
  <AccountFeatureSectionPanel
    title='Account Random Reward Instances'
    rootTestId='acc-random-reward-instances-list'
    renderContent={renderRewards}
  />
)

/** Render the account random reward instance section inside shared chrome. */
function renderRewards(props: AccountFeaturesTabProps): JSX.Element {
  return <RewardsTab {...props} />
}
