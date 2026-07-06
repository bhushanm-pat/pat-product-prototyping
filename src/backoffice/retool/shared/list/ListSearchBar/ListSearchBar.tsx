import { Button } from '@/backoffice/retool/shared/ui'
import type { FC, FormEvent, ReactNode } from 'react'
import styles from './ListSearchBar.module.css'

/** Props for the {@link ListSearchBar} primitive. */
export interface ListSearchBarProps {
  /**
   * Filter inputs — one or more `<Field>` wrappers. Caller owns the field
   * primitives so each list can mix Input / Select / Multiselect /
   * SegmentedControl as the prod parity demands.
   */
  children: ReactNode
  /** Fires when the Search button is clicked or the user presses Enter. */
  onSearch: () => void
  /** Fires when Clear is clicked — caller should `resetFilters()` + bump. */
  onClear: () => void
  /** Override the Search button label. */
  searchLabel?: ReactNode
  /** Override the Clear button label. */
  clearLabel?: ReactNode
  /** Disables both buttons (and form submit) while a query is in flight. */
  busy?: boolean
  /** Disables only the Search button. */
  searchDisabled?: boolean
  /** Disables only the Clear button. */
  clearDisabled?: boolean
  /** Override Search button testid. */
  searchTestId?: string
  /** Override Clear button testid. */
  clearTestId?: string
  /** Root testid — defaults to `list-search-bar`. */
  'data-testid'?: string
}

/**
 * ListSearchBar — search Form-shaped layout that hosts caller-provided
 * filter inputs and emits Search / Clear events. Mirrors prod's
 * `<feature>SearchForm` containers (RewardTemplatesContainer.rsx,
 * QLTemplatesContainer.rsx, ChainOffersTemplatesContainer.rsx, …).
 *
 * The component is purely visual — the consumer owns `useListQuery` and
 * decides what each Search/Clear means (e.g. `hook.refresh()` vs
 * `hook.resetFilters()`). The consumer also owns the Retool query trigger
 * via the `version`-watching effect.
 */
export const ListSearchBar: FC<ListSearchBarProps> = ({
  children,
  onSearch,
  onClear,
  searchLabel = 'Search',
  clearLabel = 'Clear',
  busy = false,
  searchDisabled = false,
  clearDisabled = false,
  searchTestId,
  clearTestId,
  'data-testid': testid = 'list-search-bar',
}) => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    if (busy || searchDisabled) return
    onSearch()
  }
  return (
    <form className={styles.searchBar} data-testid={testid} onSubmit={handleSubmit}>
      <div className={styles.fields}>{children}</div>
      <div className={styles.actions}>
        <Button
          variant='ghost'
          size='sm'
          onClick={onClear}
          disabled={busy || clearDisabled}
          data-testid={clearTestId ?? `${testid}-clear`}
        >
          {clearLabel}
        </Button>
        <Button
          variant='primary'
          size='sm'
          type='submit'
          disabled={busy || searchDisabled}
          data-testid={searchTestId ?? `${testid}-search`}
        >
          {searchLabel}
        </Button>
      </div>
    </form>
  )
}
