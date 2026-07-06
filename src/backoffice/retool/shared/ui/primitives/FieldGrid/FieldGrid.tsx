import type { FC, ReactNode } from 'react'
import styles from './FieldGrid.module.css'

/** Props for the FieldGrid primitive. */
export interface FieldGridProps {
  children: ReactNode
  'data-testid'?: string
}

/** Responsive grid wrapper used to lay out form fields side by side. */
export const FieldGrid: FC<FieldGridProps> = ({ children, 'data-testid': testid }) => (
  <div className={styles.fieldGrid} data-testid={testid}>
    {children}
  </div>
)
