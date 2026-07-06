import { type FC } from 'react'
import { AccountFeatureSectionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-section-panel'
import type { AccountFeaturesTabProps } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { ChainOffersTab } from './ChainOffersTab'

/** AccountChainOfferInstancesList exposes account-scoped chain offer operations. */
export const AccountChainOfferInstancesList: FC = () => (
  <AccountFeatureSectionPanel
    title='Account Chain Offer Instances'
    rootTestId='acc-chain-offer-instances-list'
    renderContent={renderChainOffers}
  />
)

/** Render the account chain offer instance section inside shared chrome. */
function renderChainOffers(props: AccountFeaturesTabProps): JSX.Element {
  return <ChainOffersTab {...props} />
}
