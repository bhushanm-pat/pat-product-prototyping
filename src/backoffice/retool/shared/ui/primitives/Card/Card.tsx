import type { FC, ReactNode } from 'react'
import styles from './Card.module.css'

/** Props for the Card primitive. */
export interface CardProps {
  title?: string
  subtitle?: string | undefined
  /** Right-aligned header slot for actions / status pills. */
  headerRight?: ReactNode
  children: ReactNode
  'data-testid'?: string
}

/**
 * Card primitive — the standard content container for editor pages.
 * Title renders as uppercase, letter-spaced section head.
 */
export const Card: FC<CardProps> = ({ title, subtitle, headerRight, children, 'data-testid': testid }) => {
  return (
    <section className={styles.card} data-testid={testid}>
      {(title !== undefined || headerRight !== undefined) && (
        <div className={styles.cardHeader}>
          <div className={styles.cardHeaderTitleBlock}>
            {title !== undefined && <h3 className={styles.cardTitle}>{title}</h3>}
            {subtitle !== undefined && subtitle.length > 0 && <span className={styles.cardSubtitle}>{subtitle}</span>}
          </div>
          {headerRight !== undefined && <div className={styles.cardHeaderRight}>{headerRight}</div>}
        </div>
      )}
      <div className={styles.cardBody}>{children}</div>
    </section>
  )
}
