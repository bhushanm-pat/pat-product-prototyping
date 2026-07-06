import { type FC, useState } from 'react'
import { LoyaltySystemPicker } from '@/backoffice/retool/shared/pickers/loyalty-system-picker'
import { XpVariantPicker } from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import { Button, Field, Input, Select, Stack } from '@/backoffice/retool/shared/ui'
import { AccountFeatureActionPanel } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-action-panel'
import { AccountFeatureList } from '@/backoffice/retool/components/account/gaming-features/common/account-feature-list'
import {
  ACCOUNT_XP_VARIANT_FILTER,
  useAccountLoyaltySystemPicker,
  useAccountXpVariantPicker,
} from '@/backoffice/retool/components/account/gaming-features/common/account-feature-catalog-pickers'
import type {
  AccountFeaturesTabProps,
  FeatureRow,
} from '@/backoffice/retool/components/account/gaming-features/common/types'
import {
  normalizeXpBalanceRow,
  normalizeXpLogRow,
} from '@/backoffice/retool/components/account/gaming-features/loyalty/loyaltyRowNormalization'
import {
  buildLoyaltyGracePayload,
  buildLoyaltyStatusPayload,
  buildLoyaltyXpPayload,
  coerceLoyaltyStatus,
  coerceLoyaltyXpType,
  isPositiveLoyaltyXpAmount,
  LOYALTY_STATUS_OPTIONS,
  normalizeLoyaltyRow,
  readLoyaltyRowActionCodes,
  readLoyaltyRowStatus,
  todayIsoDate,
  type LoyaltyStatus,
  type LoyaltyXpType,
} from './LoyaltyTab.model'
import styles from '@/backoffice/retool/components/account/gaming-features/common/account-gaming-features.module.css'

const TP = 'acc-features'

/** LoyaltyTab mirrors prod AccountFeatures loyalty assignment and XP calls. */
export const LoyaltyTab: FC<AccountFeaturesTabProps> = (props) => (
  <Stack gap='md' data-testid={`${TP}-loyalty`}>
    <LoyaltyAssignForm {...props} />
    <XpVariantsTab {...props} />
    <LoyaltySystemsTable {...props} />
  </Stack>
)

/** XpVariantsTab lists balances and emits add/deduct XP operations. */
export const XpVariantsTab: FC<AccountFeaturesTabProps> = (props) => (
  <Stack gap='md' data-testid={`${TP}-xp-variants`}>
    <XpBalancesTable {...props} />
    <LoyaltyXpForm {...props} />
    <AccountFeatureList
      testId={`${TP}-xp-log-table`}
      rows={props.inputs.xpLogs.map(normalizeXpLogRow)}
      columns={['id', 'created_at', 'amount', 'multiplier', 'type', 'source', 'reference']}
      emptyText='No XP logs'
    />
  </Stack>
)

/** XpBalancesTable exposes every XP variant balance before mutation controls. */
const XpBalancesTable: FC<AccountFeaturesTabProps> = ({ inputs }) => (
  <AccountFeatureList
    testId={`${TP}-xp-balance-table`}
    rows={inputs.xpBalances.map(normalizeXpBalanceRow)}
    filterMode='xpVariant'
    columns={['id', 'name', 'display_name', 'abbreviation', 'code', 'active', 'current_xp']}
    emptyText='No XP balances'
  />
)

/** LoyaltyAssignForm emits prod assign DTO shape. */
const LoyaltyAssignForm: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => {
  const [systemCode, setSystemCode] = useState('')
  const [initialStatus, setInitialStatus] = useState<LoyaltyStatus>('active')
  const picker = useAccountLoyaltySystemPicker(inputs.loyaltyTemplates, events)
  const selected = picker.knownByCode.get(systemCode)
  const assignDisabled = disabled || systemCode.length === 0 || selected === undefined || selected.isAvailable === false
  return (
    <AccountFeatureActionPanel
      flushTop
      title='Assign loyalty system'
      subtitle='Select a loyalty system and starting state for this account.'
      data-testid={`${TP}-loyalty-assign-panel`}
      action={
        <Button
          data-testid={`${TP}-loyalty-assign`}
          disabled={assignDisabled}
          onClick={() =>
            emit(
              {
                accountId: inputs.accountId,
                loyaltySystemCode: systemCode,
                silent: initialStatus === 'silent',
              },
              events.assignLoyalty,
            )
          }
        >
          Assign system
        </Button>
      }
    >
      <Field label='Loyalty system' htmlFor={`${TP}-loyalty-system`}>
        <LoyaltySystemPicker
          data-testid={`${TP}-loyalty-system`}
          bridge={picker}
          max={1}
          value={systemCode.length > 0 ? [systemCode] : []}
          onChange={(next) => setSystemCode(next[0] ?? '')}
          placeholder='Select system'
          disabled={disabled}
        />
      </Field>
      <Field label='Initial status' htmlFor={`${TP}-loyalty-active`}>
        <div className={styles.actions}>
          <Button
            id={`${TP}-loyalty-active`}
            data-testid={`${TP}-loyalty-active`}
            variant={initialStatus === 'active' ? 'primary' : 'secondary'}
            size='sm'
            disabled={disabled}
            onClick={() => setInitialStatus('active')}
          >
            Active
          </Button>
          <Button
            data-testid={`${TP}-loyalty-silent`}
            variant={initialStatus === 'silent' ? 'primary' : 'secondary'}
            size='sm'
            disabled={disabled}
            onClick={() => setInitialStatus('silent')}
          >
            Silent
          </Button>
          <Button data-testid={`${TP}-loyalty-inactive`} variant='secondary' size='sm' disabled>
            Inactive
          </Button>
        </div>
      </Field>
    </AccountFeatureActionPanel>
  )
}

/** LoyaltyXpForm emits prod setAccountXp DTO shape. */
const LoyaltyXpForm: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => {
  const [variantCode, setVariantCode] = useState('')
  const [xpAmount, setXpAmount] = useState('100')
  const [xpType, setXpType] = useState<LoyaltyXpType>('ADD')
  const picker = useAccountXpVariantPicker(inputs.xpBalances, events)
  return (
    <AccountFeatureActionPanel
      title='Apply XP adjustment'
      subtitle='Choose an XP variant, direction, and amount for this account.'
      data-testid={`${TP}-xp-adjust-panel`}
      action={
        <Button
          data-testid={`${TP}-xp-submit`}
          disabled={disabled || variantCode.length === 0 || !isPositiveLoyaltyXpAmount(xpAmount)}
          onClick={() => {
            const payload = buildLoyaltyXpPayload({
              accountId: inputs.accountId,
              variantCode,
              amount: xpAmount,
              type: xpType,
              todayDate: todayIsoDate(),
            })
            if (payload !== null) emit(payload, events.setLoyaltyXp)
          }}
        >
          Apply XP
        </Button>
      }
    >
      <Field label='XP variant' htmlFor={`${TP}-xp-variant`}>
        <XpVariantPicker
          data-testid={`${TP}-xp-variant`}
          filter={ACCOUNT_XP_VARIANT_FILTER}
          bridge={picker}
          max={1}
          value={variantCode.length > 0 ? [variantCode] : []}
          onChange={(next) => setVariantCode(next[0] ?? '')}
          placeholder='Select variant'
          disabled={disabled}
        />
      </Field>
      <Field label='Type' htmlFor={`${TP}-xp-type`}>
        <Select
          data-testid={`${TP}-xp-type`}
          value={xpType}
          onChange={(event) => setXpType(coerceLoyaltyXpType(event.target.value))}
          options={[
            { value: 'ADD', label: 'ADD' },
            { value: 'REMOVE', label: 'REMOVE' },
          ]}
        />
      </Field>
      <Field label='Amount' htmlFor={`${TP}-xp-amount`}>
        <Input
          data-testid={`${TP}-xp-amount`}
          type='number'
          min='1'
          value={xpAmount}
          onChange={(event) => setXpAmount(event.target.value)}
          mono
        />
      </Field>
    </AccountFeatureActionPanel>
  )
}

/** LoyaltySystemsTable emits status/grace-period DTOs for assigned systems. */
const LoyaltySystemsTable: FC<AccountFeaturesTabProps> = ({ inputs, emit, disabled, events }) => (
  <AccountFeatureList
    testId={`${TP}-loyalty-table`}
    rows={inputs.loyaltyInstances.map(normalizeLoyaltyRow)}
    filterMode='loyalty'
    columns={[
      'loyalty_system_id',
      'loyalty_system_name',
      'current_state',
      'assigned_at',
      'current_level',
      'xp_variant_name',
      'current_xp',
      'lifetime_xp_earned',
      'highest_level',
    ]}
    emptyText='No loyalty systems'
    actionColumn={
      disabled ? undefined : (row) => <LoyaltyRowActions row={row} inputs={inputs} emit={emit} events={events} />
    }
  />
)

/** Props for one assigned loyalty-system action row. */
interface LoyaltyRowActionsProps {
  row: FeatureRow
  inputs: AccountFeaturesTabProps['inputs']
  emit: AccountFeaturesTabProps['emit']
  events: AccountFeaturesTabProps['events']
}

/** LoyaltyRowActions emits prod status and grace-period DTOs for one row. */
const LoyaltyRowActions: FC<LoyaltyRowActionsProps> = ({ row, inputs, emit, events }) => {
  const { accountLoyaltySystemCode } = readLoyaltyRowActionCodes(row)
  const [graceDate, setGraceDate] = useState('')
  const [status, setStatus] = useState<LoyaltyStatus>(() => readLoyaltyRowStatus(row))

  return (
    <div className={styles.actions}>
      <Select
        data-testid={`${TP}-loyalty-status-value-${accountLoyaltySystemCode}`}
        value={status}
        onChange={(event) => setStatus(coerceLoyaltyStatus(event.target.value))}
        options={LOYALTY_STATUS_OPTIONS}
      />
      <Button
        variant='secondary'
        size='xs'
        data-testid={`${TP}-loyalty-status-${accountLoyaltySystemCode}`}
        onClick={() =>
          emit(buildLoyaltyStatusPayload({ accountId: inputs.accountId, row, status }), events.setLoyaltyStatus)
        }
      >
        Status
      </Button>
      <Input
        data-testid={`${TP}-loyalty-grace-input`}
        type='datetime-local'
        value={graceDate}
        onChange={(event) => setGraceDate(event.target.value)}
      />
      <Button
        variant='secondary'
        size='xs'
        data-testid={`${TP}-loyalty-grace-${accountLoyaltySystemCode}`}
        disabled={graceDate.length === 0}
        onClick={() => {
          const payload = buildLoyaltyGracePayload({ accountId: inputs.accountId, row, graceDate })
          if (payload !== null) emit(payload, events.updateLoyaltyGrace)
        }}
      >
        Grace
      </Button>
    </div>
  )
}
