import {
  ListChrome,
  ListFilterRow,
  ListTagLogicFilters,
  useEditRowActions,
  useListQuery,
  type UseListQueryResult,
} from '@/backoffice/retool/shared/list'
import { InlineInputField } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { type ChangeEvent, type FC } from 'react'
import { useChainOfferTemplatesBridge } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-templates-list/bridge/retoolBridge'
import type {
  ChainOfferTemplateRow,
  ChainOfferTemplatesFilters,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-templates-list/model/types'
import { CHAIN_OFFER_TEMPLATES_COLUMNS } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-templates-list/table/columns'

const INITIAL_FILTERS: ChainOfferTemplatesFilters = {
  search: '',
  offerCode: '',
  tagsCsv: '',
  tagsAnd: '',
  excludeTagsCsv: 'archived,test',
  excludeAnd: '',
}

const TESTID = 'chain-offer-templates-list'

/** Props for the chain-offer templates filter sub-rows. */
interface FiltersFormProps {
  list: UseListQueryResult<ChainOfferTemplatesFilters>
}

/** Search and offer-code filter row. */
const KeywordFilters: FC<FiltersFormProps> = ({ list }) => {
  const onText =
    (key: 'search' | 'offerCode') =>
    (e: ChangeEvent<HTMLInputElement>): void => {
      list.setFilter(key, e.target.value)
    }
  return (
    <>
      <InlineInputField
        data-testid={`${TESTID}-search`}
        label='Search'
        value={list.filters.search}
        onChange={onText('search')}
        placeholder='Code, name, or a tag'
        type='search'
      />
      <InlineInputField
        data-testid={`${TESTID}-offer-code`}
        label='Offer code'
        value={list.filters.offerCode}
        onChange={onText('offerCode')}
        placeholder='Paste purchase offer code'
      />
    </>
  )
}

/** Two-row filters form: keyword filters above, tag filters below. */
const FiltersForm: FC<FiltersFormProps> = ({ list }) => (
  <>
    <ListFilterRow>
      <KeywordFilters list={list} />
    </ListFilterRow>
    <ListFilterRow>
      <ListTagLogicFilters list={list} testIdPrefix={TESTID} />
    </ListFilterRow>
  </>
)

/**
 * Chain Offer Templates list page (the React replacement for the
 * `ChainOfferTemplatesView`-screen native widget chain). Filters mirror
 * prod's ChainOffersTemplatesContainer.rsx: keyword + purchase-offer-code
 * prefix + include/exclude tag controls with AND/OR logic. Row-level edit
 * handoff is fired only by the rightmost-cell action icon cluster — the
 * bare row click only reveals row actions.
 */
export const ChainOfferTemplatesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<ChainOfferTemplatesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const bridge = useChainOfferTemplatesBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget, 'Details')
  return (
    <ListChrome<ChainOfferTemplatesFilters, ChainOfferTemplateRow>
      testId={TESTID}
      title='Chain Offer Templates'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={CHAIN_OFFER_TEMPLATES_COLUMNS}
      rowKey={(r) => r.code}
      addLabel='+ New'
      rowActions={rowActions}
      copyAction={{
        field: 'code',
        ariaLabel: 'Copy code',
        onCopy: bridge.copyText,
      }}
      emptyMessage='No chain offer templates match the current filters.'
    />
  )
}
