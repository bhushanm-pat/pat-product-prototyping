import { type FC, type ChangeEvent } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import {
  ListChrome,
  ListFilterRow,
  ListTagLogicFilters,
  useEditRowActions,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { InlineInputField } from '@/backoffice/retool/shared/ui'
import { XP_VARIANTS_COLUMNS } from '@/backoffice/retool/components/gaming-features/loyalty/xp-variants-list/table/columns'
import { useXpVariantsBridge } from '@/backoffice/retool/components/gaming-features/loyalty/xp-variants-list/bridge/retoolBridge'
import type {
  XpVariantRow,
  XpVariantsFilters,
} from '@/backoffice/retool/components/gaming-features/loyalty/xp-variants-list/model/types'

const INITIAL_FILTERS: XpVariantsFilters = {
  search: '',
  tagsCsv: '',
  tagsAnd: '',
  excludeTagsCsv: 'archived,test',
  excludeAnd: '',
}

const TESTID = 'xp-variants-list'

/** Props for the XP-variants filter form: the shared list-query handle. */
interface FiltersFormProps {
  list: UseListQueryResult<XpVariantsFilters>
}

/** Filter form for the XP-variants list (search + include/exclude tags). */
const FiltersForm: FC<FiltersFormProps> = ({ list }) => {
  const onSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    list.setFilter('search', e.target.value)
  }
  return (
    <>
      <ListFilterRow>
        <InlineInputField
          data-testid={`${TESTID}-search`}
          label='Search'
          value={list.filters.search}
          onChange={onSearchChange}
          placeholder='Code, name, display name, or abbreviation'
          type='search'
        />
      </ListFilterRow>
      <ListFilterRow>
        <ListTagLogicFilters list={list} testIdPrefix={TESTID} includeLabel='Include' excludeLabel='Exclude' />
      </ListFilterRow>
    </>
  )
}

/**
 * XP Variants list page (the React replacement for the
 * `XpVariantsView`-screen `Container + LoyaltyXPVariantsTable` pair).
 * Filters mirror prod's LoyaltyXPVariantsContainer.rsx: keyword search
 * over name/code/displayName/abbreviation + include/exclude tag filters
 * with AND/OR logic. Row-level edit handoff is fired only by the
 * rightmost-cell pencil icon — the bare row click does nothing.
 */
export const XpVariantsList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<XpVariantsFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const bridge = useXpVariantsBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<XpVariantsFilters, XpVariantRow>
      testId={TESTID}
      title='XP Variants'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={XP_VARIANTS_COLUMNS}
      rowKey={(r) => r.code}
      addLabel='+ New'
      rowActions={rowActions}
      emptyMessage='No XP variants match the current filters.'
    />
  )
}
