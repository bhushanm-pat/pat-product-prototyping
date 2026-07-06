import type { LoadStatus } from '@/backoffice/retool/shared/retool'
import { hasPresentMessages, isPresentMessage } from '@/backoffice/retool/shared/validation'
import { Banner, type BannerChecklistItem } from '@/backoffice/retool/shared/ui'
import type { ReactNode } from 'react'

export { hasPresentMessages, isPresentMessage }

/**
 * Pull a non-empty `code` string off a `loaded` `LoadStatus`, or `null`
 * for any other state. Treats `null`, `undefined`, and the empty string
 * as "no code". Used by editor headers to show a code pill only when
 * the loaded record actually has one.
 */
export function loadedCode<T extends { code?: string | null }>(status: LoadStatus<T>): string | null {
  if (status.kind !== 'loaded') return null
  const c = status.data.code
  return c !== null && c !== undefined && c.length > 0 ? c : null
}

/** Default heading for the "Before you save" checklist banner. */
function defaultChecklistHeading(itemCount: number): string {
  const plural = itemCount === 1 ? '' : 's'
  const verbS = itemCount === 1 ? 's' : ''
  return `Before you save · ${String(itemCount)} item${plural} need${verbS} attention`
}

/** Input to `renderChecklistBanner`. */
export interface RenderChecklistBannerInput {
  items: readonly BannerChecklistItem[]
  /** Optional override for the banner heading. Defaults to the standard
   *  "Before you save · N item(s) need(s) attention" pattern. */
  heading?: ReactNode
  'data-testid'?: string
}

/**
 * Render the editor footer's pre-save checklist `<Banner tone="checklist">`,
 * or `undefined` when there is nothing to surface. The default heading is
 * the canonical "Before you save · N item(s) need(s) attention" line;
 * callers with bespoke copy (e.g. prize-table's "balance the probabilities")
 * pass their own `heading`.
 */
export function renderChecklistBanner(input: RenderChecklistBannerInput): ReactNode {
  const { items, heading, 'data-testid': testid } = input
  if (items.length === 0) return undefined
  return (
    <Banner
      tone='checklist'
      heading={heading ?? defaultChecklistHeading(items.length)}
      items={items}
      data-testid={testid}
    />
  )
}
