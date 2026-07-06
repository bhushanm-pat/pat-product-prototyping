import { type FC } from 'react'
import { AccountFeatureSectionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-section-panel'
import type { AccountFeaturesTabProps } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { AccountXpBalancesTab } from './AccountXpBalancesTab'

/** AccountXpVariantsList exposes account-scoped XP balance operations. */
export const AccountXpVariantsList: FC = () => (
  <AccountFeatureSectionPanel
    title='Account XP Variants'
    rootTestId='acc-xp-variants-list'
    renderContent={renderXpVariants}
  />
)

/** Render the account XP variants section inside shared chrome. */
function renderXpVariants(props: AccountFeaturesTabProps): JSX.Element {
  return <AccountXpBalancesTab {...props} />
}
