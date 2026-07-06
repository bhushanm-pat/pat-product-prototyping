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
import { QUESTLINE_TEMPLATES_COLUMNS } from '@/backoffice/retool/components/gaming-features/questline/questline-templates-list/table/columns'
import { useQuestlineTemplatesBridge } from '@/backoffice/retool/components/gaming-features/questline/questline-templates-list/bridge/retoolBridge'
import type {
  QuestlineTemplateRow,
  QuestlineTemplatesFilters,
} from '@/backoffice/retool/components/gaming-features/questline/questline-templates-list/model/types'

const INITIAL_FILTERS: QuestlineTemplatesFilters = {
  search: '',
  offerCode: '',
  active: '',
  test: '',
  tagsCsv: '',
  tagsAnd: '',
  excludeTagsCsv: 'archived,test',
  excludeAnd: '',
}

const TESTID = 'questline-templates-list'

/** Props for the questline-templates filter form. */
interface FiltersFormProps {
  list: UseListQueryResult<QuestlineTemplatesFilters>
}

/** Renders the keyword + offer-code filter inputs. */
const KeywordFilters: FC<FiltersFormProps> = ({ list }) => {
  const onText =
    (key: 'search' | 'offerCode') =>
    (e: ChangeEvent<HTMLInputElement>): void =>
      list.setFilter(key, e.target.value)
  return (
    <>
      <InlineInputField
        data-testid={`${TESTID}-search`}
        label='Search'
        value={list.filters.search}
        onChange={onText('search')}
        placeholder='Code, name, displayName, or a tag'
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

/** Stack of two filter rows (keywords on top, tag logic underneath). */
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
 * Questline Templates list page (the React replacement for the
 * `QuestlinesTemplatesView`-screen native widget chain). Filters
 * mirror prod's QLTemplatesContainer.rsx: free-text keyword search +
 * purchase-offer-code prefix lookup + include/exclude tag CSV with
 * AND/OR logic. Row-level edit handoff
 * is fired only by the rightmost-cell action icon cluster — the bare row
 * click only reveals row actions.
 */
export const QuestlineTemplatesList: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const list = useListQuery<QuestlineTemplatesFilters>({
    initialFilters: INITIAL_FILTERS,
    initialPageSize: 50,
  })
  const bridge = useQuestlineTemplatesBridge(list)
  const rowActions = useEditRowActions(bridge.openEditTarget)
  return (
    <ListChrome<QuestlineTemplatesFilters, QuestlineTemplateRow>
      testId={TESTID}
      title='Questline Templates'
      list={list}
      bridge={bridge}
      filtersForm={<FiltersForm list={list} />}
      columns={QUESTLINE_TEMPLATES_COLUMNS}
      rowKey={(r) => r.code}
      addLabel='+ New'
      rowActions={rowActions}
      copyAction={{
        field: 'code',
        ariaLabel: 'Copy code',
        onCopy: bridge.copyText,
      }}
      emptyMessage='No questline templates match the current filters.'
    />
  )
}
