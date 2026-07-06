import {
  ListChrome,
  ListFilterRow,
  useEditRowActions,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { InlineInputField } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC } from 'react'
import { useChainOfferThemesBridge } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-themes-list/bridge/retoolBridge'
import type {
  ChainOfferThemeRow,
  ChainOfferThemesFilters,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-themes-list/model/types'
import { CHAIN_OFFER_THEMES_COLUMNS } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-themes-list/table/columns'

const INITIAL_FILTERS: ChainOfferThemesFilters = {
  q: '',
}

const TESTID = 'chain-offer-themes-list'

/** Props for the chain-offer themes filters row. */
interface FiltersFormProps {
  list: UseListQueryResult<ChainOfferThemesFilters>
}

/** Filters row: free-text search across name, id, and code. */
const FiltersForm: FC<FiltersFormProps> = ({ list }) => {
  const onQChange = (e: ChangeEvent<HTMLInputElement>): void => list.setFilter('q', e.target.value)
  return (
    <ListFilterRow>
      <InlineInputField
        data-testid={`${TESTID}-q`}
        label='Search'
        value={list.filters.q}
        onChange={onQChange}
        placeholder='Name, ID, or code'
        type='search'
      />
    </ListFilterRow>
  )
}

/**
 * Chain Offer Themes Configurator list page (the React replacement for the
 * `ChainOfferThemesView`-screen native widget chain). Mirrors prod's
 * `COThemesConfiguratorContainer.rsx` table view (id / name / offers /
 * created / modified) and the single Edit Action — bare row clicks do
 * nothing; only the rightmost-cell pencil hands off. The toolbar adds a
 * server-side free-text `q` filter (no prod equivalent — prod's themes
 * page has no filters; the demo gains a search bar so populated test
 * databases stay browsable). Underlying table `offer_chain.figma_theme`
 * is a demo prototype with no `is_active` / tags columns, so no further
 * filters apply.
 */
export const ChainOfferThemesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<ChainOfferThemesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const bridge = useChainOfferThemesBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<ChainOfferThemesFilters, ChainOfferThemeRow>
      testId={TESTID}
      title='Chain Offer Themes Configurator'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={CHAIN_OFFER_THEMES_COLUMNS}
      rowKey={(r) => r.code}
      addLabel='+ New'
      rowActions={rowActions}
      emptyMessage='No chain offer themes match the current filters.'
    />
  )
}
