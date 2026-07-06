import { type FC, useState } from 'react'
import { fireRetoolEventAfterStateSync } from '@/backoffice/retool/shared/retool'
import { ListResultsTable, type ListColumn, type SortState } from '@/backoffice/retool/shared/list'
import { Button, Field, Input, Modal, Select, Stack, Text } from '@/backoffice/retool/shared/ui'
import { AccountFeatureList } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-list'
import { displayValue } from '@/backoffice/retool/components/account/gaming-features/common/helpers'
import type {
  AccountFeaturesTabProps,
  FeatureRow,
} from '@/backoffice/retool/components/account/gaming-features/common/types'
import {
  normalizeXpBalanceRow,
  normalizeXpLogRow,
  readRowString,
} from '@/backoffice/retool/components/account/gaming-features/loyalty/loyaltyRowNormalization'
import {
  buildXpAdjustmentPayload,
  filterActiveRows,
  isPositiveFiniteAmount,
  isXpDateValid,
  logColumnHeader,
  logsForVariant,
  rowNumber,
  todayDate,
  XP_BALANCE_COLUMNS,
  XP_LOG_COLUMN_KEYS,
  XP_LOG_PAGE_SIZE,
  type XpAction,
  type XpAdjustment,
} from './AccountXpBalancesTab.model'
import styles from '@/backoffice/retool/components/account/gaming-features/common/account-gaming-features.module.css'

const TP = 'acc-features'
const XP_LOG_TABLE_COLUMNS = XP_LOG_COLUMN_KEYS.map((key) => ({
  key,
  header: logColumnHeader(key),
  sortable: true,
  render: (row: FeatureRow) => displayValue(row[key]),
})) satisfies readonly ListColumn<FeatureRow>[]

/** AccountXpBalancesTab mirrors prod AccountFeatures XP balance actions. */
export const AccountXpBalancesTab: FC<AccountFeaturesTabProps> = ({
  inputs,
  emit,
  setXpLogsParams,
  disabled,
  events,
}) => {
  const state = useXpBalanceActions({ inputs, emit, setXpLogsParams, events })
  const balances = inputs.xpBalances.map(normalizeXpBalanceRow)

  return (
    <Stack gap='md' data-testid={`${TP}-xp-variants`}>
      <Field label='Active' htmlFor={`${TP}-xp-active`}>
        <Select
          data-testid={`${TP}-xp-active`}
          value={state.activeFilter}
          onChange={(event) => state.setActiveFilter(event.target.value)}
          options={[
            { value: 'true', label: 'Yes' },
            { value: 'false', label: 'No' },
          ]}
          placeholder='All'
        />
      </Field>
      <AccountFeatureList
        testId={`${TP}-xp-balance-table`}
        rows={filterActiveRows(balances, state.activeFilter)}
        filterMode='xpVariant'
        columns={XP_BALANCE_COLUMNS}
        emptyText='No XP balances'
        actionColumn={(row) => (
          <XpBalanceActions row={row} disabled={disabled} onAdjust={state.openAdjustment} onLogs={state.openLogs} />
        )}
      />
      <XpAdjustmentModal
        adjustment={state.adjustment}
        amount={state.amount}
        date={state.date}
        disabled={disabled}
        onAmountChange={state.setAmount}
        onDateChange={state.setDate}
        onSubmit={state.submitAdjustment}
        onClose={state.closeAdjustment}
      />
      <XpLogsModal
        row={state.logsRow}
        rows={logsForVariant(inputs.xpLogs, state.logsRow)}
        page={state.logsPage}
        pageSize={XP_LOG_PAGE_SIZE}
        sort={state.logsSort}
        onPageChange={state.changeLogsPage}
        onSortChange={state.changeLogsSort}
        onClose={state.closeLogs}
      />
    </Stack>
  )
}

/** State hook args for prod AccountFeatures XP balance actions. */
interface XpBalanceStateArgs {
  inputs: AccountFeaturesTabProps['inputs']
  emit: AccountFeaturesTabProps['emit']
  setXpLogsParams: AccountFeaturesTabProps['setXpLogsParams']
  events: AccountFeaturesTabProps['events']
}

/** Manage AccountFeatures XP modal state and Retool event handoff. */
function useXpBalanceActions({ inputs, emit, setXpLogsParams, events }: XpBalanceStateArgs) {
  const [adjustment, setAdjustment] = useState<XpAdjustment | null>(null)
  const [amount, setAmount] = useState('1')
  const [date, setDate] = useState(() => todayDate())
  const [activeFilter, setActiveFilter] = useState('')
  const logs = useXpLogRequests({ events, setXpLogsParams })

  const openAdjustment = (action: XpAction, row: FeatureRow): void => {
    setAmount('1')
    setDate(todayDate())
    setAdjustment({ action, row })
  }
  const closeAdjustment = (): void => setAdjustment(null)
  const submitAdjustment = (): void => {
    const payload = buildXpAdjustmentPayload({
      accountId: inputs.accountId,
      adjustment,
      amount,
      date,
    })
    if (payload === null) return
    emit(payload, events.setLoyaltyXp)
    closeAdjustment()
  }
  return {
    ...logs,
    activeFilter,
    adjustment,
    amount,
    closeAdjustment,
    date,
    openAdjustment,
    setActiveFilter,
    setAmount,
    setDate,
    submitAdjustment,
  }
}

/** Handle server-paginated XP log modal state and Retool query handoff. */
function useXpLogRequests({ events, setXpLogsParams }: Pick<XpBalanceStateArgs, 'events' | 'setXpLogsParams'>) {
  const [logsRow, setLogsRow] = useState<FeatureRow | null>(null)
  const [logsPage, setLogsPage] = useState(0)
  const [logsSort, setLogsSort] = useState<SortState>({
    column: '',
    dir: 'desc',
  })
  const requestLogs = (row: FeatureRow, page: number, sort: SortState): void => {
    setXpLogsParams({
      variantId: readRowString(row, ['id', 'variantId', 'variant_id']),
      limit: XP_LOG_PAGE_SIZE,
      offset: page * XP_LOG_PAGE_SIZE,
      sortBy: sort.column,
      sortDir: sort.dir,
    })
    fireRetoolEventAfterStateSync(events.fetchXpLogs)
  }
  const openLogs = (row: FeatureRow): void => {
    const nextSort: SortState = { column: '', dir: 'desc' }
    setLogsRow(row)
    setLogsPage(0)
    setLogsSort(nextSort)
    requestLogs(row, 0, nextSort)
  }
  const closeLogs = (): void => {
    setLogsRow(null)
    setLogsPage(0)
  }
  const changeLogsPage = (nextPage: number): void => {
    if (logsRow === null) return
    setLogsPage(nextPage)
    requestLogs(logsRow, nextPage, logsSort)
  }
  const changeLogsSort = (column: string): void => {
    if (logsRow === null) return
    const nextSort: SortState = {
      column,
      dir: logsSort.column === column && logsSort.dir === 'asc' ? 'desc' : 'asc',
    }
    setLogsSort(nextSort)
    setLogsPage(0)
    requestLogs(logsRow, 0, nextSort)
  }

  return {
    changeLogsPage,
    changeLogsSort,
    closeLogs,
    logsPage,
    logsRow,
    logsSort,
    openLogs,
  }
}

/** Props for prod-style row actions on the XP balance table. */
interface XpBalanceActionsProps {
  row: FeatureRow
  disabled: boolean
  onAdjust: (action: XpAction, row: FeatureRow) => void
  onLogs: (row: FeatureRow) => void
}

/** XpBalanceActions renders prod row actions for one balance row. */
const XpBalanceActions: FC<XpBalanceActionsProps> = ({ row, disabled, onAdjust, onLogs }) => {
  const id = readRowString(row, ['id', 'code'])
  const currentXp = rowNumber(row, ['current_xp', 'currentXp'])
  return (
    <div className={styles.actions}>
      <Button
        size='xs'
        variant='secondary'
        data-testid={`${TP}-xp-add-${id}`}
        disabled={disabled}
        onClick={() => onAdjust('Add', row)}
      >
        Add XP
      </Button>
      {currentXp > 0 && (
        <Button
          size='xs'
          variant='secondary'
          data-testid={`${TP}-xp-deduct-${id}`}
          disabled={disabled}
          onClick={() => onAdjust('Deduct', row)}
        >
          Deduct XP
        </Button>
      )}
      <Button size='xs' variant='secondary' data-testid={`${TP}-xp-logs-${id}`} onClick={() => onLogs(row)}>
        View logs
      </Button>
    </div>
  )
}

/** Props for the prod-style Add/Deduct XP modal. */
interface XpAdjustmentModalProps {
  adjustment: XpAdjustment | null
  amount: string
  date: string
  disabled: boolean
  onAmountChange: (next: string) => void
  onDateChange: (next: string) => void
  onSubmit: () => void
  onClose: () => void
}

/** XpAdjustmentModal mirrors prod Add/Deduct XP modal fields. */
const XpAdjustmentModal: FC<XpAdjustmentModalProps> = ({
  adjustment,
  amount,
  date,
  disabled,
  onAmountChange,
  onDateChange,
  onSubmit,
  onClose,
}) => {
  const row = adjustment?.row
  const currentXp = rowNumber(row, ['current_xp', 'currentXp'])
  const action = adjustment?.action ?? 'Add'
  return (
    <Modal
      data-testid={`${TP}-xp-adjust-modal`}
      title={`${action} XP`}
      open={adjustment !== null}
      onDismiss={onClose}
      actions={
        <>
          <Button variant='secondary' data-testid={`${TP}-xp-adjust-cancel`} onClick={onClose}>
            Cancel
          </Button>
          <Button
            data-testid={`${TP}-xp-submit`}
            disabled={
              disabled ||
              !isPositiveFiniteAmount(amount) ||
              !isXpDateValid(action, date) ||
              (action === 'Deduct' && currentXp <= 0)
            }
            onClick={onSubmit}
          >
            {action}
          </Button>
        </>
      }
    >
      <Stack gap='md'>
        <Stack gap='xs'>
          <Text size='sm'>ID: {readRowString(row, ['id'])}</Text>
          <Text size='sm'>Display name: {readRowString(row, ['display_name', 'displayName'])}</Text>
          <Text size='sm'>Current XP: {String(currentXp)}</Text>
        </Stack>
        <div className={styles.actionPanelFields}>
          <Field label='Amount' htmlFor={`${TP}-xp-amount`}>
            <Input
              data-testid={`${TP}-xp-amount`}
              type='number'
              min='1'
              value={amount}
              onChange={(event) => onAmountChange(event.target.value)}
              mono
            />
          </Field>
          {action === 'Add' && (
            <Field label='For Date' htmlFor={`${TP}-xp-date`}>
              <Input
                data-testid={`${TP}-xp-date`}
                type='date'
                value={date}
                onChange={(event) => onDateChange(event.target.value)}
              />
            </Field>
          )}
        </div>
      </Stack>
    </Modal>
  )
}

/** Props for the prod-style variant-scoped XP logs modal. */
interface XpLogsModalProps {
  row: FeatureRow | null
  rows: readonly FeatureRow[]
  page: number
  pageSize: number
  sort: SortState
  onPageChange: (nextPage: number) => void
  onSortChange: (column: string) => void
  onClose: () => void
}

/** XpLogsModal mirrors prod variant-scoped XP logs modal. */
const XpLogsModal: FC<XpLogsModalProps> = ({
  row,
  rows,
  page,
  pageSize,
  sort,
  onPageChange,
  onSortChange,
  onClose,
}) => {
  const visibleRows = rows.map(normalizeXpLogRow)
  const total = visibleRows.length > 0 ? rowNumber(visibleRows[0], ['totalCount', 'total_count']) : 0

  return (
    <Modal
      data-testid={`${TP}-xp-logs-modal`}
      title={`XP logs: ${readRowString(row, ['display_name', 'displayName', 'name'])}`}
      open={row !== null}
      onDismiss={onClose}
      size='lg'
    >
      <ListResultsTable<FeatureRow>
        data-testid={`${TP}-xp-log-table`}
        rows={visibleRows}
        columns={XP_LOG_TABLE_COLUMNS}
        rowKey={(logRow) => {
          const id = readRowString(logRow, ['id'])
          return id !== '' ? id : readRowString(logRow, ['created_at'])
        }}
        sort={sort}
        onSortChange={onSortChange}
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={onPageChange}
        emptyMessage='No XP logs'
      />
    </Modal>
  )
}
