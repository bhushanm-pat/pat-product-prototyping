import { type FC } from 'react'
import { AccountFeatureSectionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-section-panel'
import type { AccountFeaturesTabProps } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { QuestlinesTab } from './QuestlinesTab'

/** AccountQuestlineInstancesList exposes account-scoped questline operations. */
export const AccountQuestlineInstancesList: FC = () => (
  <AccountFeatureSectionPanel
    title='Account Questline Instances'
    rootTestId='acc-questline-instances-list'
    renderContent={renderQuestlines}
  />
)

/** Render the account questline instance section inside shared chrome. */
function renderQuestlines(props: AccountFeaturesTabProps): JSX.Element {
  return <QuestlinesTab {...props} />
}
