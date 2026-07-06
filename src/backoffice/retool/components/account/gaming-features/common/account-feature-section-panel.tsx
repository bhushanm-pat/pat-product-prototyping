import { type FC, useCallback } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { accountStatusHint, EditorFooter } from '@/backoffice/retool/shared/editor'
import { fireRetoolEventAfterStateSync, useAccountPanelLoad } from '@/backoffice/retool/shared/retool'
import { Badge, Banner, ErrorBoundary, Text } from '@/backoffice/retool/shared/ui'
import { useRetoolEvents, useRetoolInputs, useRetoolOutputs } from './retoolBridge'
import type { AccountFeaturePayload, AccountFeaturesTabProps } from './types'
import styles from './account-gaming-features.module.css'

const TP = 'acc-features'

/** Props for rendering one account gaming-feature list page. */
export interface AccountFeatureSectionPanelProps {
  title: string
  rootTestId: string
  renderContent: (tabProps: AccountFeaturesTabProps) => JSX.Element
}

/** Header props for account-scoped feature pages. */
interface AccountFeatureHeaderProps {
  title: string
  titleTestId: string
  accountId: number
  isFetching: boolean
  disabled: boolean
}

/** Footer props for account-scoped feature pages. */
interface AccountFeatureFooterProps {
  accountId: number
  errorMessage: string
  isFetching: boolean
  disabled: boolean
  testId: string
}

/** AccountFeatureSectionPanel renders shared account gaming-feature chrome. */
export const AccountFeatureSectionPanel: FC<AccountFeatureSectionPanelProps> = ({
  title,
  rootTestId,
  renderContent,
}) => {
  Retool.useComponentSettings({ defaultWidth: 24, defaultHeight: 80 })
  useAccountPanelLoad()
  const inputs = useRetoolInputs()
  const outputs = useRetoolOutputs()
  const events = useRetoolEvents()

  const emit = useCallback(
    (payload: AccountFeaturePayload, event: () => void) => {
      outputs.setPayload(payload)
      fireRetoolEventAfterStateSync(event)
    },
    [outputs],
  )

  const disabled =
    inputs.isReadOnly ||
    inputs.accountId <= 0 ||
    inputs.restrictions.includes('no_game') ||
    inputs.restrictions.includes('no_purchase')

  const tabProps: AccountFeaturesTabProps = {
    inputs,
    emit,
    setXpLogsParams: outputs.setXpLogsParams,
    disabled,
    events,
  }

  return (
    <div className={styles.root} data-testid={rootTestId}>
      <AccountFeatureHeader
        title={title}
        titleTestId={`${rootTestId}-title`}
        accountId={inputs.accountId}
        isFetching={inputs.isFetching}
        disabled={disabled}
      />
      {inputs.errorMessage.length > 0 && (
        <Banner tone='error' data-testid={`${TP}-error`}>
          {inputs.errorMessage}
        </Banner>
      )}
      <ErrorBoundary subject='AccountFeatures' testId={`${rootTestId}-boundary`}>
        <div className={styles.tabBody}>{renderContent(tabProps)}</div>
      </ErrorBoundary>
      <AccountFeatureFooter
        testId={`${rootTestId}-footer`}
        accountId={inputs.accountId}
        errorMessage={inputs.errorMessage}
        isFetching={inputs.isFetching}
        disabled={disabled}
      />
    </div>
  )
}

/** AccountFeatureHeader renders account context and mutation lock state. */
const AccountFeatureHeader: FC<AccountFeatureHeaderProps> = ({
  title,
  titleTestId,
  accountId,
  isFetching,
  disabled,
}) => (
  <div className={styles.header}>
    <Text size='lg' data-testid={titleTestId}>
      {title}
    </Text>
    <div className={styles.meta}>
      <Badge tone={isFetching ? 'warning' : 'neutral'}>{isFetching ? 'Loading' : `Account ${accountId}`}</Badge>
      {disabled && (
        <Badge tone='danger' data-testid={`${TP}-locked`}>
          Mutation locked
        </Badge>
      )}
    </div>
  </div>
)

/** AccountFeatureFooter renders shared Retool footer state. */
const AccountFeatureFooter: FC<AccountFeatureFooterProps> = ({
  accountId,
  errorMessage,
  isFetching,
  disabled,
  testId,
}) => (
  <EditorFooter
    data-testid={testId}
    status={errorMessage.length > 0 ? 'invalid' : isFetching ? 'saving' : disabled ? 'invalid' : 'idle'}
    statusHint={
      disabled ? 'Feature mutations are locked for this account.' : accountStatusHint(accountId, 'feature operations')
    }
  />
)
