import type { FC, ReactNode } from 'react'
import styles from './EmptyState.module.css'

/** Props for the EmptyState primitive. */
export interface EmptyStateProps {
  children: ReactNode
  'data-testid'?: string
}

/** Dashed placeholder used when a list or picker has nothing to show. */
export const EmptyState: FC<EmptyStateProps> = ({ children, 'data-testid': testid }) => (
  <div className={styles.emptyState} data-testid={testid}>
    {children}
  </div>
)
