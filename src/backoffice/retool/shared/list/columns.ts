/**
 * Column factories for the most repeated list-table cell shapes:
 * date-only and date-time renderers. Built on top of `formatIsoAsDate`
 * / `formatIsoAsDateTime` so every list view uses the same UTC-anchored
 * formatting contract.
 *
 * Replaces the 7-line literal column descriptor that ~30 columns across
 * 16 list pages declared independently:
 *
 *   {
 *     key: 'modifiedAt',
 *     header: 'Modified',
 *     sortable: true,
 *     width: '130px',
 *     render: (r) => formatIsoAsDate(r.modifiedAt)
 *   }
 *
 * Now: `dateColumn<TRow>({ key: 'modifiedAt', header: 'Modified', sortable: true })`.
 */

import { formatIsoAsDate, formatIsoAsDateTime } from '@/backoffice/retool/shared/datetime'
import type { ListColumn } from './types'

/**
 * Default width for date / date-time columns. Wide enough to fit
 * `YYYY-MM-DD HH:mm` plus a sort caret without wrapping; matches the
 * width every existing list page hard-coded.
 */
const DEFAULT_DATE_WIDTH = '130px'

/** Shared options for date / date-time column factories. */
export interface DateColumnOptions<TRow> {
  /** Field on the row holding the ISO string (`createdAt`, `modified_at`, …). */
  key: keyof TRow & string
  /** Header copy shown in the `<th>`. */
  header: string
  /** When true, the header becomes a sort button. Default false. */
  sortable?: boolean
  /**
   * Sort key sent to `onSortChange` when the header is clicked. Falls
   * back to `key`. Use when the SQL sort whitelist names the column
   * differently from the data field (e.g. `key: 'modified_at'` but
   * `sortKey: 'modifiedAt'`).
   */
  sortKey?: string
  /** Override the default 130px width. */
  width?: string
}

/** Build a column that renders an ISO timestamp as `YYYY-MM-DD`. */
export function dateColumn<TRow>(options: DateColumnOptions<TRow>): ListColumn<TRow> {
  return {
    key: options.key,
    header: options.header,
    sortable: options.sortable,
    sortKey: options.sortKey,
    width: options.width ?? DEFAULT_DATE_WIDTH,
    render: (row) => formatIsoAsDate(row[options.key] as string | null | undefined),
  }
}

/** Build a column that renders an ISO timestamp as `YYYY-MM-DD HH:mm`. */
export function dateTimeColumn<TRow>(options: DateColumnOptions<TRow>): ListColumn<TRow> {
  return {
    key: options.key,
    header: options.header,
    sortable: options.sortable,
    sortKey: options.sortKey,
    width: options.width ?? DEFAULT_DATE_WIDTH,
    render: (row) => formatIsoAsDateTime(row[options.key] as string | null | undefined),
  }
}
