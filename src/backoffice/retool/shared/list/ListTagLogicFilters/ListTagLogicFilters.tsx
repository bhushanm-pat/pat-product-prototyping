import { type ChangeEvent, type ReactNode } from 'react'
import { TagsLogicField, type TagsLogicValue } from '@/backoffice/retool/shared/ui'
import type { UseListQueryResult } from '@/backoffice/retool/shared/list/useListQuery'

/** Filter keys shared by tag-aware list SQL additionalScope contracts. */
export interface ListTagLogicFilterFields {
  tagsCsv: string
  tagsAnd: TagsLogicValue
  excludeTagsCsv: string
  excludeAnd: TagsLogicValue
}

/** Props for {@link ListTagLogicFilters}. */
export interface ListTagLogicFiltersProps<TFilters extends ListTagLogicFilterFields> {
  list: UseListQueryResult<TFilters>
  testIdPrefix: string
  includeLabel?: ReactNode
  excludeLabel?: ReactNode
  includePlaceholder?: string
  excludePlaceholder?: string
}

/**
 * ListTagLogicFilters — include/exclude tag CSV filters with AND/OR toggles.
 */
export const ListTagLogicFilters = <TFilters extends ListTagLogicFilterFields>({
  list,
  testIdPrefix,
  includeLabel = 'Include Tags',
  excludeLabel = 'Exclude Tags',
  includePlaceholder = 'tag1,tag2',
  excludePlaceholder = 'archived,test',
}: ListTagLogicFiltersProps<TFilters>): JSX.Element => {
  const onIncludeCsv = (e: ChangeEvent<HTMLInputElement>): void => {
    list.setFilter('tagsCsv', e.target.value as TFilters['tagsCsv'])
  }
  const onExcludeCsv = (e: ChangeEvent<HTMLInputElement>): void => {
    list.setFilter('excludeTagsCsv', e.target.value as TFilters['excludeTagsCsv'])
  }
  const onIncludeLogic = (next: TagsLogicValue): void => {
    list.setFilter('tagsAnd', next as TFilters['tagsAnd'])
  }
  const onExcludeLogic = (next: TagsLogicValue): void => {
    list.setFilter('excludeAnd', next as TFilters['excludeAnd'])
  }
  return (
    <>
      <TagsLogicField
        data-testid={`${testIdPrefix}-tags-include`}
        label={includeLabel}
        csvValue={list.filters.tagsCsv}
        onCsvChange={onIncludeCsv}
        logicValue={list.filters.tagsAnd}
        onLogicChange={onIncludeLogic}
        placeholder={includePlaceholder}
      />
      <TagsLogicField
        data-testid={`${testIdPrefix}-tags-exclude`}
        label={excludeLabel}
        csvValue={list.filters.excludeTagsCsv}
        onCsvChange={onExcludeCsv}
        logicValue={list.filters.excludeAnd}
        onLogicChange={onExcludeLogic}
        placeholder={excludePlaceholder}
      />
    </>
  )
}
