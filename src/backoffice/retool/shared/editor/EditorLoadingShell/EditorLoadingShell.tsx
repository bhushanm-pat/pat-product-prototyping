import type { FC, ReactNode } from 'react'
import type { LoadStatus } from '@/backoffice/retool/shared/retool'
import { Banner } from '@/backoffice/retool/shared/ui/composites/Banner/Banner'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { Card } from '@/backoffice/retool/shared/ui/primitives/Card/Card'
import { EmptyState } from '@/backoffice/retool/shared/ui/primitives/EmptyState/EmptyState'
import styles from './EditorLoadingShell.module.css'

/** Props for EditorLoadingShell. */
export interface EditorLoadingShellProps {
  /** The discriminated load status from `useRetoolLoadState`. */
  status: LoadStatus<unknown>
  /** Fires the Retool `retryLoad` event — re-triggers the host get query. */
  onRetry: () => void
  /** Fires the Retool `back` event — used from the error / not-found states. */
  onBack: () => void
  /** Copy shown while loading. Defaults to "Loading…". */
  loadingLabel?: string
  /** Copy shown in the not-found state. Defaults to "Not found". */
  notFoundLabel?: string
  /** Editor content — rendered only in `new` and `loaded` states. */
  children: ReactNode
}

/**
 * Renders the right view per load state:
 *
 *  - `loading`    → skeleton card so the user sees progress, not a blank form
 *  - `error`      → Banner + Retry/Back buttons so the user can recover
 *  - `not-found`  → EmptyState + Back so the user doesn't accidentally insert
 *                   a new row because an empty form looked identical to "+ New"
 *  - `new`/`loaded` → the editor's own children
 *
 * `new` and `loaded` render identically on purpose: the difference is carried
 * by `useEditableEntity`, not by this shell. Keeping the shell agnostic means
 * editors don't duplicate the "am I in edit mode?" branch.
 */
export const EditorLoadingShell: FC<EditorLoadingShellProps> = ({
  status,
  onRetry,
  onBack,
  loadingLabel = 'Loading…',
  notFoundLabel = 'Not found',
  children,
}) => {
  if (status.kind === 'loading') {
    return (
      <Card data-testid='editor-loading-shell-loading'>
        <div className={styles.skeletonStack} aria-live='polite'>
          <div className={styles.skeletonLine} />
          <div className={styles.skeletonLine} />
          <div className={styles.skeletonBlock} />
          <span className={styles.loadingLabel}>{loadingLabel}</span>
        </div>
      </Card>
    )
  }

  if (status.kind === 'error') {
    return (
      <Card data-testid='editor-loading-shell-error'>
        <Banner tone='error' data-testid='editor-loading-shell-error-banner'>
          Couldn&apos;t load this record — {status.message}
        </Banner>
        <div className={styles.actionsRow}>
          <Button data-testid='editor-loading-shell-retry' variant='primary' onClick={onRetry}>
            Retry
          </Button>
          <Button data-testid='editor-loading-shell-back' variant='ghost' onClick={onBack}>
            Back
          </Button>
        </div>
      </Card>
    )
  }

  if (status.kind === 'not-found') {
    return (
      <Card data-testid='editor-loading-shell-not-found'>
        <EmptyState data-testid='editor-loading-shell-not-found-body'>{notFoundLabel}</EmptyState>
        <div className={styles.actionsRow}>
          <Button data-testid='editor-loading-shell-back' variant='primary' onClick={onBack}>
            Back to list
          </Button>
        </div>
      </Card>
    )
  }

  return <>{children}</>
}
