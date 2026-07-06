import { type FC, useState } from 'react'
import { TrashIcon } from '@/backoffice/retool/shared/list/icons'
import { RandomRewardPicker } from '@/backoffice/retool/shared/pickers/random-reward-picker'
import { Button, Field, Stack } from '@/backoffice/retool/shared/ui'
import { AccountFeatureActionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-action-panel'
import { AccountFeatureList } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-list'
import { FeatureTable } from '@/backoffice/retool/components/account/gaming-features/common/feature-table'
import {
  ACCOUNT_RANDOM_REWARD_FILTER,
  findFeatureRowByPickerCode,
  rowNumber,
  useAccountRandomRewardPicker,
} from '@/backoffice/retool/components/account/gaming-features/common/account-feature-catalog-pickers'
import { makeRequestId } from '@/backoffice/retool/components/account/gaming-features/common/helpers'
import type { AccountFeaturesTabProps } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { buildRandomRewardCreatePayload, canCreateRandomRewardInstance } from './RewardsTab.model'

const TP = 'acc-features'

/** RewardsTab mirrors AccountFeatures RewardInstancesContainer operations. */
export const RewardsTab: FC<AccountFeaturesTabProps> = (props) => (
  <Stack gap='md' data-testid={`${TP}-rewards`}>
    <RandomRewardCreateForm {...props} />
    <RandomRewardInstanceTable {...props} />
    <FeatureTable
      testId={`${TP}-reward-log-table`}
      rows={props.inputs.rewardLogs}
      columns={['eventType', 'bundleName', 'sc', 'gc', 'xp', 'source', 'createdAt']}
      emptyText='No reward log entries'
    />
  </Stack>
)

/** RandomRewardCreateForm emits CreateRandomRewardInstanceRequest. */
const RandomRewardCreateForm: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => {
  const [templateCode, setTemplateCode] = useState('')
  const picker = useAccountRandomRewardPicker(inputs.randomRewardTemplates, events)
  const selected = findFeatureRowByPickerCode(picker.knownByCode, templateCode)
  const canCreate = canCreateRandomRewardInstance(templateCode, selected)
  return (
    <AccountFeatureActionPanel
      flushTop
      title='Add random reward instance'
      subtitle='Choose a reward template to create one instance for this account.'
      data-testid={`${TP}-rr-create-panel`}
      action={
        <Button
          data-testid={`${TP}-rr-create`}
          disabled={disabled || !canCreate}
          onClick={() => {
            const payload = buildRandomRewardCreatePayload({
              accountId: inputs.accountId,
              selected,
              requestId: makeRequestId('account-feature-random-reward'),
            })
            if (payload !== null) emit(payload, events.createRandomReward)
          }}
        >
          Add instance
        </Button>
      }
    >
      <Field label='Random reward template' htmlFor={`${TP}-rr-template`}>
        <RandomRewardPicker
          data-testid={`${TP}-rr-template`}
          filter={ACCOUNT_RANDOM_REWARD_FILTER}
          bridge={picker}
          max={1}
          value={templateCode.length > 0 ? [templateCode] : []}
          onChange={(next) => setTemplateCode(next[0] ?? '')}
          placeholder='Select template'
          disabled={disabled}
        />
      </Field>
    </AccountFeatureActionPanel>
  )
}

/** RandomRewardInstanceTable emits DeleteRandomRewardInstancesRequest. */
const RandomRewardInstanceTable: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => (
  <AccountFeatureList
    testId={`${TP}-rr-table`}
    rows={inputs.randomRewardInstances}
    filterMode='reward'
    columns={['template_id', 'template_name', 'status', 'expires_at', 'created_at', 'modified_at']}
    emptyText='No random rewards'
    rowActions={
      disabled
        ? undefined
        : [
            {
              key: 'retract',
              icon: <TrashIcon />,
              ariaLabel: 'Retract random reward instance',
              onClick: (row) => {
                const rewardInstanceId = rowNumber(row, 'id')
                if (rewardInstanceId <= 0) return
                emit(
                  {
                    accountId: inputs.accountId,
                    rewardInstanceId,
                  },
                  events.deleteRandomReward,
                )
              },
            },
          ]
    }
  />
)
