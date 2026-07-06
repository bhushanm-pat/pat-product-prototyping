import { Retool } from '@tryretool/custom-component-support'
import { type FC, useEffect, useMemo } from 'react'
import {
  EditIcon,
  ListChrome,
  ListFilterRow,
  type RowAction,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { SegmentedControl, TriStateFilter } from '@/backoffice/retool/shared/ui'
import { JACKPOT_PREFERENCES_COLUMNS } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preferences-list/table/columns'
import { useJackpotPreferencesBridge } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preferences-list/bridge/retoolBridge'
import type {
  JackpotPreferenceRow,
  JackpotPreferencesFilters,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preferences-list/model/types'

const INITIAL_FILTERS: JackpotPreferencesFilters = {
  currency: 'GC',
  showInactive: '',
}

const TESTID = 'jackpot-preferences-list'

/**
 * Currency segmented control + status filter. Currency mirrors
 * prod's `JackpotPreferencesTabsContainer.rsx` — two tabs (`JackpotGC`
 * always shown, `JackpotSC` gated by feature flag). Status keeps the existing
 * show-inactive control honest: All is a true no-filter state, Yes shows
 * disabled preferences only, No shows enabled preferences only.
 */
const JackpotPreferencesFiltersForm: FC<{
  list: UseListQueryResult<JackpotPreferencesFilters>
  scTabEnabled: boolean
}> = ({ list, scTabEnabled }) => {
  const onCurrency = (next: 'GC' | 'SC'): void => list.setFilter('currency', next)
  const onShowInactive = (next: '' | 'true' | 'false'): void => list.setFilter('showInactive', next)
  const currencyOptions = scTabEnabled
    ? ([
        { value: 'GC', label: 'Jackpot GC' },
        { value: 'SC', label: 'Jackpot SC' },
      ] as const)
    : ([{ value: 'GC', label: 'Jackpot GC' }] as const)
  return (
    <ListFilterRow>
      <SegmentedControl
        options={currencyOptions}
        value={list.filters.currency}
        onChange={onCurrency}
        aria-label='Currency'
        data-testid={`${TESTID}-currency`}
      />
      <TriStateFilter
        data-testid={`${TESTID}-show-inactive`}
        label='Inactive'
        value={list.filters.showInactive}
        onChange={onShowInactive}
      />
    </ListFilterRow>
  )
}

/**
 * JackpotPreferencesList — React replacement for the prod
 * `JackpotPreferencesTabsContainer.rsx` view (currency tabs + inactive status
 * toggle + table + Add/Edit row actions). Reads rows from
 * `jackpotPreferencesList.data`, mirrors filter state into hidden outputs
 * so the SQL query receives `{additionalScope: { currency, showInactive }}`
 * on its `fetch` event. Edit/Add row actions write the row id into a
 * hidden output and fire the corresponding event for the wiring script
 * to perform the state-plugin handoff + navigation.
 */
export const JackpotPreferencesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<JackpotPreferencesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const bridge = useJackpotPreferencesBridge(list)
  // SC tab gating: if feature flag flips off after a user picked SC,
  // snap back to GC so the list query never runs against an SC tab the
  // backend treats as hidden.
  useEffect(() => {
    if (!bridge.scTabEnabled && list.filters.currency === 'SC') {
      list.setFilter('currency', 'GC')
    }
  }, [bridge.scTabEnabled, list])
  // RowAction has no `disabled` prop (it isn't supported by the table
  // primitive). When canEdit is false, hide the row action entirely so
  // the user has no edit affordance.
  const rowActions = useMemo<readonly RowAction<JackpotPreferenceRow>[]>(
    () =>
      bridge.canEdit
        ? [
            {
              key: 'edit',
              icon: <EditIcon />,
              ariaLabel: 'Edit',
              onClick: bridge.openEditTarget,
            },
          ]
        : [],
    [bridge.canEdit, bridge.openEditTarget],
  )
  return (
    <ListChrome<JackpotPreferencesFilters, JackpotPreferenceRow>
      testId={TESTID}
      title='Jackpot Preferences'
      list={list}
      bridge={bridge}
      filtersForm={<JackpotPreferencesFiltersForm list={list} scTabEnabled={bridge.scTabEnabled} />}
      columns={JACKPOT_PREFERENCES_COLUMNS}
      rowKey={(r) => String(r.id)}
      addLabel='+ Add New Jackpot'
      addDisabled={!bridge.canEdit}
      rowActions={rowActions}
      emptyMessage='No jackpot preferences match the current filters.'
    />
  )
}
