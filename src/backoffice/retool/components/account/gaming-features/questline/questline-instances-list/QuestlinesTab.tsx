import { type FC, useState } from 'react'
import { TrashIcon } from '@/backoffice/retool/shared/list/icons'
import { QuestlineTemplatePicker } from '@/backoffice/retool/shared/pickers/questline-template-picker'
import { readStringOrNumber } from '@/backoffice/retool/shared/retool'
import { Button, Checkbox, DateTimeInput, Field, Stack } from '@/backoffice/retool/shared/ui'
import { AccountFeatureActionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-action-panel'
import { AccountFeatureList } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-list'
import {
  findFeatureRowByPickerCode,
  useAccountQuestlineTemplatePicker,
} from '@/backoffice/retool/components/account/gaming-features/common/account-feature-catalog-pickers'
import type { AccountFeaturesTabProps } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { buildQuestlineCreatePayload, questlineGuardHint, questlineUnavailableReason } from './QuestlinesTab.model'

const TP = 'acc-features'

/** QuestlinesTab mirrors prod questline create/retract AccountFeatures calls. */
export const QuestlinesTab: FC<AccountFeaturesTabProps> = (props) => (
  <Stack gap='md' data-testid={`${TP}-quests`}>
    <QuestlineCreateForm {...props} />
    <QuestlineInstanceTable {...props} />
  </Stack>
)

/** QuestlineCreateForm emits create-for-account DTO. */
const QuestlineCreateForm: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => {
  const [templateCode, setTemplateCode] = useState('')
  const [overwrite, setOverwrite] = useState(false)
  const [availableFrom, setAvailableFrom] = useState<string | null>(null)
  const picker = useAccountQuestlineTemplatePicker(inputs.questlineTemplates, events)
  const selected = findFeatureRowByPickerCode(picker.knownByCode, templateCode)
  const unavailableReason = questlineUnavailableReason(selected)
  const guardHint = questlineGuardHint(selected, inputs.restrictions)
  const canCreate = !disabled && templateCode.length > 0 && selected !== undefined && unavailableReason === null
  return (
    <AccountFeatureActionPanel
      flushTop
      title='Add questline instance'
      subtitle='Choose a questline template, optional start time, and conflict rule.'
      data-testid={`${TP}-ql-create-panel`}
      action={
        <Button
          data-testid={`${TP}-ql-create`}
          disabled={!canCreate}
          title={unavailableReason ?? undefined}
          onClick={() =>
            emit(
              buildQuestlineCreatePayload(inputs.accountId, selected, {
                availableFrom,
                overwriteExistingInstance: overwrite,
              }),
              events.createQuestline,
            )
          }
        >
          Add instance
        </Button>
      }
    >
      <Field
        label='Questline template'
        htmlFor={`${TP}-ql-template`}
        hint={guardHint}
        error={unavailableReason}
        slug='questline-template'
      >
        <QuestlineTemplatePicker
          data-testid={`${TP}-ql-template`}
          bridge={picker}
          max={1}
          value={templateCode.length > 0 ? [templateCode] : []}
          onChange={(next) => setTemplateCode(next[0] ?? '')}
          placeholder='Select template'
          disabled={disabled}
        />
      </Field>
      <Checkbox
        data-testid={`${TP}-ql-overwrite`}
        label='Overwrite'
        checked={overwrite}
        onChange={() => setOverwrite((value) => !value)}
      />
      <Field label='Available from' htmlFor={`${TP}-ql-available-from`}>
        <DateTimeInput
          data-testid={`${TP}-ql-available-from`}
          value={availableFrom}
          onChange={setAvailableFrom}
          minuteStep={15}
          disabled={disabled}
        />
      </Field>
    </AccountFeatureActionPanel>
  )
}

/** QuestlineInstanceTable emits retract-by-code and retract-all DTOs. */
const QuestlineInstanceTable: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => (
  <Stack gap='sm' data-testid={`${TP}-ql-instances`}>
    <Button
      data-testid={`${TP}-ql-retract-all`}
      variant='danger'
      disabled={disabled || inputs.questlineInstances.length === 0}
      onClick={() => emit({ accountId: inputs.accountId }, events.retractAllQuestlines)}
    >
      Remove All
    </Button>
    <AccountFeatureList
      testId={`${TP}-ql-table`}
      rows={inputs.questlineInstances}
      filterMode='questline'
      columns={[
        'id',
        'questlineTemplateId',
        'questlineTemplateCode',
        'templateName',
        'templateType',
        'status',
        'scheduledAt',
        'expiresAt',
        'completedAt',
        'createdAt',
        'modifiedAt',
        'code',
      ]}
      emptyText='No questlines'
      rowActions={
        disabled
          ? undefined
          : [
              {
                key: 'retract',
                icon: <TrashIcon />,
                ariaLabel: 'Retract questline instance',
                onClick: (row) => {
                  const questlineInstanceCode = readStringOrNumber(row.code)
                  if (questlineInstanceCode.length === 0) return
                  emit({ questlineInstanceCode }, events.retractQuestline)
                },
              },
            ]
      }
    />
  </Stack>
)
