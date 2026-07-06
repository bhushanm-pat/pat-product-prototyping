import { Button, ErrorBoundary } from '@/backoffice/retool/shared/ui'
import type { FC, ReactNode } from 'react'
import styles from './ListShell.module.css'

/**
 * Optional primary action button (typically "+ New" / "+ Add ...").
 * `disabled` is supported because some screens gate Add by role
 * (e.g. `CurrentRolesConfig.value.RoleRewardTemplatesEdit`).
 */
export interface ListShellPrimaryAction {
  label: ReactNode
  onClick: () => void
  /** data-testid for the action button — required so tests stay deterministic. */
  testid: string
  disabled?: boolean
}

/** Props for the {@link ListShell} primitive. */
export interface ListShellProps {
  /** Page title shown in the header. */
  title: ReactNode
  /** Optional muted line under the title (e.g. result count, "for {brand}"). */
  subtitle?: ReactNode
  /** Right-aligned slot in the header — chips, status badges, totals. */
  headerRight?: ReactNode
  /** When set, renders a refresh icon-button calling this handler. */
  onRefresh?: () => void
  /** Disables the refresh button (e.g. while a query is in flight). */
  refreshing?: boolean
  /** Renders a primary action button next to the refresh button. */
  primaryAction?: ListShellPrimaryAction
  /** Last load-error message — null/empty hides the banner. */
  errorMessage?: string | null
  /** Optional reset hook for the inline render-error boundary's "Try again"
   *  button. Typically wired to the same callback as `onRefresh` so a
   *  render crash recovers by re-running the host query. */
  onErrorReset?: () => void
  /** Body — typically `<ListSearchBar>` then `<ListResultsTable>`. */
  children: ReactNode
  /** Root data-testid. */
  'data-testid': string
}

/**
 * ListShell — page-level chrome for a list view (title + subtitle + refresh +
 * primary action + error banner + body slot). Pure React with no Retool SDK
 * awareness — pair with feature-specific Retool state hooks in the consumer.
 */
export const ListShell: FC<ListShellProps> = ({
  title,
  subtitle,
  headerRight,
  onRefresh,
  refreshing = false,
  primaryAction,
  errorMessage,
  onErrorReset,
  children,
  'data-testid': testid,
}) => {
  const hasError = errorMessage !== null && errorMessage !== undefined && errorMessage.length > 0
  return (
    <section className={styles.listShell} data-testid={testid}>
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <h2 className={styles.title} data-testid={`${testid}-title`}>
            {title}
          </h2>
          {subtitle !== undefined && subtitle !== null && (
            <span className={styles.subtitle} data-testid={`${testid}-subtitle`}>
              {subtitle}
            </span>
          )}
        </div>
        <div className={styles.headerActions}>
          {headerRight}
          {onRefresh !== undefined && (
            <Button
              variant='ghost'
              onClick={onRefresh}
              disabled={refreshing}
              data-testid={`${testid}-refresh`}
              aria-label='Refresh'
            >
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </Button>
          )}
          {primaryAction !== undefined && (
            <Button
              variant='primary'
              onClick={primaryAction.onClick}
              disabled={primaryAction.disabled === true}
              data-testid={primaryAction.testid}
            >
              {primaryAction.label}
            </Button>
          )}
        </div>
      </header>
      {hasError && (
        <div role='alert' className={styles.errorBanner} data-testid={`${testid}-error`}>
          {errorMessage}
        </div>
      )}
      <div className={styles.body}>
        <ErrorBoundary subject='List' testId={`${testid}-error-boundary`} onReset={onErrorReset ?? onRefresh}>
          {children}
        </ErrorBoundary>
      </div>
    </section>
  )
}
