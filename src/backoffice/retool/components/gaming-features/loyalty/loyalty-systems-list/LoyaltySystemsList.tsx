import {
  ListChrome,
  ListFilterRow,
  ListTagLogicFilters,
  useEditRowActions,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { InlineInputField, LabeledInline, TriStateFilter } from '@/backoffice/retool/shared/ui'
import { XpVariantIdPicker, type XpVariantIdPickerBridge } from '@/backoffice/retool/shared/pickers/xp-variant-picker'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC } from 'react'
import { LOYALTY_SYSTEMS_COLUMNS } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-systems-list/table/columns'
import { useLoyaltySystemsBridge } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-systems-list/bridge/retoolBridge'
import type {
  LoyaltySystemRow,
  LoyaltySystemsFilters,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-systems-list/model/types'
import styles from './LoyaltySystemsList.module.css'

const INITIAL_FILTERS: LoyaltySystemsFilters = {
  search: '',
  active: '',
  testOnly: '',
  xpVariantId: '',
  tagsCsv: '',
  tagsAnd: '',
  excludeTagsCsv: 'archived,test',
  excludeAnd: '',
}

const CLEARED_FILTERS: LoyaltySystemsFilters = {
  ...INITIAL_FILTERS,
  excludeTagsCsv: '',
}

const TESTID = 'loyalty-systems-list'

/** Props passed to each filter sub-form: the shared list-query handle. */
interface ListFiltersProps {
  list: UseListQueryResult<LoyaltySystemsFilters>
}

/** Props passed to the full filters form. */
interface FiltersFormProps extends ListFiltersProps {
  xpVariantCatalog: XpVariantIdPickerBridge
}

/** Keyword + active/test/XP-variant filter row for the loyalty-systems list. */
const KeywordFilters: FC<Pick<FiltersFormProps, 'list' | 'xpVariantCatalog'>> = ({ list, xpVariantCatalog }) => {
  const onSearch = (e: ChangeEvent<HTMLInputElement>): void => list.setFilter('search', e.target.value)
  const onTriState =
    (key: 'active' | 'testOnly') =>
    (next: '' | 'true' | 'false'): void =>
      list.setFilter(key, next)
  return (
    <>
      <InlineInputField
        data-testid={`${TESTID}-search`}
        label='Search'
        value={list.filters.search}
        onChange={onSearch}
        placeholder='Enter keyword'
        type='search'
      />
      <TriStateFilter
        data-testid={`${TESTID}-active`}
        label='Active'
        value={list.filters.active}
        onChange={onTriState('active')}
      />
      <TriStateFilter
        data-testid={`${TESTID}-test-only`}
        label='Test'
        value={list.filters.testOnly}
        onChange={onTriState('testOnly')}
      />
      <div className={styles.pickerFilter}>
        <LabeledInline label='XP' data-testid={`${TESTID}-xp-variant-id-wrapper`}>
          <XpVariantIdPicker
            data-testid={`${TESTID}-xp-variant-id`}
            bridge={xpVariantCatalog}
            value={list.filters.xpVariantId.length > 0 ? list.filters.xpVariantId : null}
            onChange={(id) => list.setFilter('xpVariantId', id ?? '')}
            placeholder='All variants'
          />
        </LabeledInline>
      </div>
    </>
  )
}

/** Stacks the keyword and tag filter rows above the results table. */
const FiltersForm: FC<FiltersFormProps> = ({ list, xpVariantCatalog }) => (
  <>
    <ListFilterRow>
      <KeywordFilters list={list} xpVariantCatalog={xpVariantCatalog} />
    </ListFilterRow>
    <ListFilterRow>
      <ListTagLogicFilters list={list} testIdPrefix={TESTID} includeLabel='Include' excludeLabel='Exclude' />
    </ListFilterRow>
  </>
)

/**
 * Loyalty Systems list page (the React replacement for the
 * `LoyaltySystemsView`-screen native widget chain). Filters mirror
 * prod's `LoyaltySystemsContainer.rsx`: keyword search + active /
 * test-only tri-state toggles + XP-variant select + include /
 * exclude tag CSV filters with AND/OR logic. Row-level edit handoff is fired
 * only by the rightmost-cell action icon cluster — bare row clicks only
 * reveal row actions.
 */
export const LoyaltySystemsList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<LoyaltySystemsFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const listWithClear: UseListQueryResult<LoyaltySystemsFilters> = {
    ...list,
    resetFilters: () => {
      list.setFilters(CLEARED_FILTERS)
      list.setPage(0)
    },
  }
  const bridge = useLoyaltySystemsBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<LoyaltySystemsFilters, LoyaltySystemRow>
      testId={TESTID}
      title='Loyalty Systems'
      list={listWithClear}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} xpVariantCatalog={bridge.xpVariantCatalog} />}
      columns={LOYALTY_SYSTEMS_COLUMNS}
      rowKey={(r) => r.code}
      addLabel='Add'
      rowActions={rowActions}
      emptyMessage='No loyalty systems match the current filters.'
    />
  )
}
