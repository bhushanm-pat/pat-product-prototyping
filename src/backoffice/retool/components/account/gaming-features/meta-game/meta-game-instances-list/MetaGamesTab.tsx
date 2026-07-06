import { type FC, useState } from 'react'
import {
  buildStaticInitialPickerParams,
  CatalogPicker,
  type CatalogPickerConfig,
  type ColumnDef,
} from '@/backoffice/retool/shared/pickers/common'
import pickerStyles from '@/backoffice/retool/shared/pickers/common/Picker.module.css'
import { TrashIcon } from '@/backoffice/retool/shared/list/icons'
import { Button, Field, Stack } from '@/backoffice/retool/shared/ui'
import { AccountFeatureActionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-action-panel'
import {
  rowNumber,
  useAccountMetaGameTemplatePicker,
  type MetaGameTemplateOption,
  type MetaGameTemplatePickerFilter,
  type MetaGameTemplatePickerParams,
  type MetaGameTemplateSortColumn,
} from '@/backoffice/retool/components/account/gaming-features/common/account-feature-catalog-pickers'
import { AccountFeatureList } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-list'
import { makeRequestId } from '@/backoffice/retool/components/account/gaming-features/common/helpers'
import type { AccountFeaturesTabProps } from '@/backoffice/retool/components/account/gaming-features/common/types'
import { getMetaGameMetaLine, getMetaGamePrimaryLabel, isAssignedMetaGameInstance } from './MetaGamesTab.model'

const TP = 'acc-features'

/** MetaGamesTab mirrors prod AccountFeatures Meta Game instances table. */
export const MetaGamesTab: FC<AccountFeaturesTabProps> = (props) => (
  <Stack gap='md' data-testid={`${TP}-meta-games`}>
    <MetaGameAssignForm {...props} />
    <MetaGameInstanceTable {...props} />
  </Stack>
)

/** MetaGameAssignForm emits CreatePlacePuzzleInstanceRequest. */
const MetaGameAssignForm: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => {
  const [templateCode, setTemplateCode] = useState('')
  const bridge = useAccountMetaGameTemplatePicker(inputs.metaGameTemplates, {
    fetchMetaGameTemplatePicker: events.fetchMetaGameTemplatePicker,
  })
  const templateCodes = templateCode.length > 0 ? [templateCode] : []
  const handleTemplateChange = (next: string[]) => {
    setTemplateCode(next[0] ?? '')
  }
  return (
    <AccountFeatureActionPanel
      flushTop
      title='Add meta game instance'
      subtitle='Find a meta game template and create one instance for this account.'
      data-testid={`${TP}-mg-create-panel`}
      action={
        <Button
          data-testid={`${TP}-mg-create`}
          disabled={disabled || templateCode.length === 0}
          onClick={() =>
            emit(
              {
                accountId: inputs.accountId,
                templateCode,
                requestId: makeRequestId('account-feature-meta-game'),
              },
              events.createMetaGameInstance,
            )
          }
        >
          Add instance
        </Button>
      }
    >
      <Field label='Meta game template' htmlFor={`${TP}-mg-template-trigger`}>
        <CatalogPicker<
          MetaGameTemplateOption,
          MetaGameTemplateSortColumn,
          MetaGameTemplatePickerParams,
          MetaGameTemplatePickerFilter
        >
          config={META_GAME_PICKER_CONFIG}
          filter={META_GAME_FILTER}
          bridge={bridge}
          max={1}
          value={templateCodes}
          onChange={handleTemplateChange}
          placeholder='Select meta game template'
          disabled={disabled}
          data-testid={`${TP}-mg-template`}
        />
      </Field>
    </AccountFeatureActionPanel>
  )
}

const META_GAME_FILTER: MetaGameTemplatePickerFilter = null

const COLUMNS: readonly ColumnDef<MetaGameTemplateOption, MetaGameTemplateSortColumn>[] = [
  { key: 'id', label: 'ID', className: pickerStyles.colId },
  { key: 'name', label: 'Name', className: pickerStyles.colName },
  { key: 'code', label: 'Code', className: pickerStyles.colCode },
  { key: 'expires_after_hours', label: 'Expires After (h)' },
]

/** MetaGameInstanceTable mirrors prod assigned-instance removal. */
const MetaGameInstanceTable: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => (
  <AccountFeatureList
    testId={`${TP}-mg-table`}
    rows={inputs.metaGameInstances}
    filterMode='metaGame'
    columns={['template_id', 'template_name', 'effective_status', 'expires_at', 'created_at', 'modified_at']}
    emptyText='No meta game instances'
    actionColumn={
      disabled
        ? undefined
        : (row) =>
            isAssignedMetaGameInstance(row) ? (
              <Button
                data-testid={`${TP}-mg-delete-${String(row.__rowIndex ?? row.id ?? 'row')}`}
                size='icon'
                variant='danger'
                aria-label='Remove meta game instance'
                title='Remove'
                onClick={() => {
                  const instanceId = rowNumber(row, 'id')
                  if (instanceId <= 0) return
                  emit(
                    {
                      accountId: inputs.accountId,
                      instanceId,
                    },
                    events.deleteMetaGameInstance,
                  )
                }}
              >
                <TrashIcon />
              </Button>
            ) : (
              <span />
            )
    }
  />
)

const META_GAME_PICKER_CONFIG: CatalogPickerConfig<
  MetaGameTemplateOption,
  MetaGameTemplateSortColumn,
  MetaGameTemplatePickerParams,
  MetaGameTemplatePickerFilter
> = {
  initialParams: buildStaticInitialPickerParams('name'),
  title: 'Select meta game template',
  columns: COLUMNS,
  getPrimaryLabel: getMetaGamePrimaryLabel,
  getMetaLine: getMetaGameMetaLine,
  getSummaryLabel: getMetaGamePrimaryLabel,
  nounSingular: 'meta game template',
  nounPlural: 'meta game templates',
  searchPlaceholder: 'Search id, name, code…',
  renderEmptyHint: (query) =>
    query.length > 0
      ? 'Try a different id, name, or code.'
      : 'There are no active meta game templates in the current brand.',
  renderEmptyTitle: (query) =>
    query.length > 0 ? 'No meta game templates match your search.' : 'No meta game templates found.',
  availableAriaLabel: 'Available meta game templates',
  selectedAriaLabel: 'Selected meta game templates',
  singleMode: 'replace',
  singlePlaceholder: 'Select a meta game template...',
  showCapacityCopy: true,
}
