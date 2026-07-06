import type { FC, ReactNode } from 'react'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './Badge.module.css'

/** Visual tone for a Badge. */
export type BadgeTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger'

/** Pill size — `md` (22px, default) for editor / detail surfaces, `sm` (18px) for dense list rows. */
export type BadgeSize = 'sm' | 'md'

/** Props for the Badge primitive. */
export interface BadgeProps {
  tone?: BadgeTone
  size?: BadgeSize
  /** Render a leading 6px dot in the chip (matches status-chip pattern). */
  dot?: boolean
  children: ReactNode
  'data-testid'?: string
  title?: string
}

const TONE_CLASS: Record<BadgeTone, string> = {
  neutral: styles.badgeNeutral!,
  info: styles.badgeInfo!,
  warning: styles.badgeWarning!,
  success: styles.badgeSuccess!,
  danger: styles.badgeDanger!,
}

const SIZE_CLASS: Record<BadgeSize, string> = {
  sm: styles.badgeSm!,
  md: styles.badgeMd!,
}

/** Pill label used for status, dirty indicators, and list-table tags. */
export const Badge: FC<BadgeProps> = ({
  tone = 'neutral',
  size = 'md',
  dot = false,
  children,
  'data-testid': testid,
  title,
}) => (
  <span className={cx(styles.badge, SIZE_CLASS[size], TONE_CLASS[tone])} data-testid={testid} title={title}>
    {dot && <span className={styles.badgeDot} aria-hidden='true' />}
    {children}
  </span>
)
