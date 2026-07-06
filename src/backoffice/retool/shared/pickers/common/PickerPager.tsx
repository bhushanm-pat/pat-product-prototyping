import type { FC } from 'react'
import { pagerRangeLabel } from '@/backoffice/retool/shared/pagination'
import { Button, Select, type SelectOption } from '@/backoffice/retool/shared/ui'
import styles from './Picker.module.css'

/** Props for the pagination footer. */
export interface PickerPagerProps {
  offset: number
  limit: number
  rowsOnPage: number
  totalCount: number
  pageSizeOptions: readonly number[]
  onPrev: () => void
  onNext: () => void
  onChangeLimit: (limit: number) => void
  testId: string
}

/**
 * Footer of the available pane: range label on the left, page-size
 * dropdown + Prev/Next on the right.
 */
export const PickerPager: FC<PickerPagerProps> = ({
  offset,
  limit,
  rowsOnPage,
  totalCount,
  pageSizeOptions,
  onPrev,
  onNext,
  onChangeLimit,
  testId,
}) => {
  const prevDisabled = offset <= 0
  const nextDisabled = offset + limit >= totalCount
  const pageSizeChoices: SelectOption[] = pageSizeOptions.map((n) => ({
    value: String(n),
    label: `${String(n)} / page`,
  }))
  return (
    <footer className={styles.pager} data-testid={`${testId}-pager`}>
      <span className={styles.pagerRange} data-testid={`${testId}-pager-range`}>
        {pagerRangeLabel({ offset, rowsOnPage, totalCount })}
      </span>
      <span className={styles.pagerPageSize}>
        <Select
          data-testid={`${testId}-pager-size`}
          value={String(limit)}
          options={pageSizeChoices}
          aria-label='Rows per page'
          onChange={(e) => {
            const next = Number(e.target.value)
            if (Number.isFinite(next) && next > 0) onChangeLimit(next)
          }}
        />
      </span>
      <Button
        data-testid={`${testId}-pager-prev`}
        variant='secondary'
        size='sm'
        onClick={onPrev}
        disabled={prevDisabled}
      >
        Prev
      </Button>
      <Button
        data-testid={`${testId}-pager-next`}
        variant='secondary'
        size='sm'
        onClick={onNext}
        disabled={nextDisabled}
      >
        Next
      </Button>
    </footer>
  )
}
