import { type FC } from 'react'
import { pagerRangeLabel } from '@/backoffice/retool/shared/pagination'
import { Button } from '@/backoffice/retool/shared/ui'
import styles from './ListResultsTable.module.css'

/** Props for the table footer pager. */
interface FooterProps {
  page: number
  pageSize: number
  total: number
  rowsLength: number
  onPageChange: (next: number) => void
  testid: string
}

/** Render the range label and Prev/Next pager controls. */
export const TableFooter: FC<FooterProps> = ({ page, pageSize, total, rowsLength, onPageChange, testid }) => {
  const rangeLabel = pagerRangeLabel({
    offset: page * pageSize,
    rowsOnPage: rowsLength,
    totalCount: total,
  })
  const isLastPage = (page + 1) * pageSize >= total
  return (
    <div className={styles.footer}>
      <span className={styles.pageInfo} data-testid={`${testid}-page-info`}>
        {rangeLabel.length > 0 ? rangeLabel : 'No results'}
      </span>
      <div className={styles.pager}>
        <Button
          variant='secondary'
          size='xs'
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
          data-testid={`${testid}-prev`}
        >
          Prev
        </Button>
        <Button
          variant='secondary'
          size='xs'
          disabled={isLastPage || rowsLength === 0}
          onClick={() => onPageChange(page + 1)}
          data-testid={`${testid}-next`}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
