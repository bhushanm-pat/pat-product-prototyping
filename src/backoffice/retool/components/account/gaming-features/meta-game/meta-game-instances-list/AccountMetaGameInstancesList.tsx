import { type FC } from 'react'
import { AccountFeatureSectionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-section-panel'
import type { AccountFeaturesTabProps } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { MetaGamesTab } from './MetaGamesTab'

/** AccountMetaGameInstancesList exposes account-scoped place-puzzle instances. */
export const AccountMetaGameInstancesList: FC = () => (
  <AccountFeatureSectionPanel
    title='Account Meta Game Instances'
    rootTestId='acc-meta-game-instances-list'
    renderContent={renderMetaGames}
  />
)

/** Render the account meta game instances section inside shared chrome. */
function renderMetaGames(props: AccountFeaturesTabProps): JSX.Element {
  return <MetaGamesTab {...props} />
}
