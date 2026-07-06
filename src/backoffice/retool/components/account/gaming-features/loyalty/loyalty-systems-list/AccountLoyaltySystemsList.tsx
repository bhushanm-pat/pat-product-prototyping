import { type FC } from 'react'
import { AccountFeatureSectionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-section-panel'
import type { AccountFeaturesTabProps } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { LoyaltyTab } from './LoyaltyTab'

/** AccountLoyaltySystemsList exposes account-scoped loyalty-system operations. */
export const AccountLoyaltySystemsList: FC = () => (
  <AccountFeatureSectionPanel
    title='Account Loyalty Systems'
    rootTestId='acc-loyalty-systems-list'
    renderContent={renderLoyaltySystems}
  />
)

/** Render the account loyalty systems section inside shared chrome. */
function renderLoyaltySystems(props: AccountFeaturesTabProps): JSX.Element {
  return <LoyaltyTab {...props} />
}
