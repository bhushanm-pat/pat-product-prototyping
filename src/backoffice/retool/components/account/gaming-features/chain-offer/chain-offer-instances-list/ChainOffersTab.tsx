import { type FC, useMemo, useState } from 'react'
import { TrashIcon } from '@/backoffice/retool/shared/list/icons'
import { ChainOfferTemplatePicker } from '@/backoffice/retool/shared/pickers/chain-offer-template-picker'
import { readStringOrNumber } from '@/backoffice/retool/shared/retool'
import { Button, Checkbox, Field, Stack } from '@/backoffice/retool/shared/ui'
import { AccountFeatureActionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-action-panel'
import { AccountFeatureList } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-list'
import {
  findFeatureRowByPickerCode,
  useAccountChainOfferTemplatePicker,
} from '@/backoffice/retool/components/account/gaming-features/common/account-feature-catalog-pickers'
import type { AccountFeaturesTabProps } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { getTemplateAssignDisabledReason } from './ChainOffersTab.model'

const TP = 'acc-features'

/** ChainOffersTab mirrors prod Create/DeleteOfferChainInstance request bodies. */
export const ChainOffersTab: FC<AccountFeaturesTabProps> = (props) => (
  <Stack gap='md' data-testid={`${TP}-offers`}>
    <ChainOfferCreateForm {...props} />
    <ChainOfferInstanceTable {...props} />
  </Stack>
)

/** ChainOfferCreateForm emits CreateOfferChainInstance body. */
const ChainOfferCreateForm: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => {
  const [templateCode, setTemplateCode] = useState('')
  const [overwrite, setOverwrite] = useState(false)
  const picker = useAccountChainOfferTemplatePicker(inputs.chainOfferTemplates, events)
  const selectedTemplate = useMemo(
    () => findFeatureRowByPickerCode(picker.knownByCode, templateCode),
    [picker.knownByCode, templateCode],
  )
  const disabledReason = getTemplateAssignDisabledReason(templateCode, selectedTemplate)
  const createDisabled = disabled || templateCode.length === 0 || disabledReason !== null

  return (
    <AccountFeatureActionPanel
      flushTop
      title='Add chain offer instance'
      subtitle='Choose a chain offer template and conflict rule for this account.'
      data-testid={`${TP}-co-create-panel`}
      action={
        <Button
          data-testid={`${TP}-co-create`}
          disabled={createDisabled}
          title={disabledReason ?? undefined}
          onClick={() =>
            emit(
              {
                offerChainTemplateCode: templateCode,
                accountId: inputs.accountId,
                overwriteExistingInstance: overwrite,
              },
              events.createChainOffer,
            )
          }
        >
          Add instance
        </Button>
      }
    >
      <Field
        label='Chain offer template'
        htmlFor={`${TP}-co-template`}
        error={disabledReason}
        slug='account-chain-offer-template'
      >
        <ChainOfferTemplatePicker
          data-testid={`${TP}-co-template`}
          bridge={picker}
          max={1}
          value={templateCode.length > 0 ? [templateCode] : []}
          onChange={(next) => setTemplateCode(next[0] ?? '')}
          placeholder='Select template'
          disabled={disabled}
          error={disabledReason ?? undefined}
        />
      </Field>
      <Checkbox
        data-testid={`${TP}-co-overwrite`}
        label='Overwrite'
        checked={overwrite}
        onChange={() => setOverwrite((value) => !value)}
      />
    </AccountFeatureActionPanel>
  )
}

/** ChainOfferInstanceTable emits DeleteOfferChainInstance body. */
const ChainOfferInstanceTable: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => (
  <AccountFeatureList
    testId={`${TP}-co-table`}
    rows={inputs.chainOfferInstances}
    filterMode='chainOffer'
    columns={['template_id', 'template_name', 'status', 'expires_at', 'created_at', 'modified_at']}
    emptyText='No chain offers'
    rowActions={
      disabled
        ? undefined
        : [
            {
              key: 'retract',
              icon: <TrashIcon />,
              ariaLabel: 'Retract chain offer instance',
              onClick: (row) => {
                const offerChainInstanceCode = readStringOrNumber(row.code)
                if (offerChainInstanceCode.length === 0) return
                emit(
                  {
                    accountId: inputs.accountId,
                    offerChainInstanceCode,
                  },
                  events.deleteChainOffer,
                )
              },
            },
          ]
    }
  />
)
