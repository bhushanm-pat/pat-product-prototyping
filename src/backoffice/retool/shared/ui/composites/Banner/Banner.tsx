import type { FC, ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './Banner.module.css'

/** Visual tone for a Banner. */
export type BannerTone = 'error' | 'warning' | 'info' | 'checklist'

/** One actionable item inside a checklist banner. */
export interface BannerChecklistItem {
  /** Stable React key. */
  id: string
  /** Visible label. Accepts rich content so callers can embed inline actions. */
  label: ReactNode
  /** Optional click handler — renders the label as a button-style link. */
  onClick?: () => void
}

/** Props for the Banner primitive. */
export interface BannerProps {
  tone?: BannerTone
  /** Checklist tone only — short heading rendered inside the icon block. */
  heading?: ReactNode
  /** Checklist tone only — bulleted issue list rendered under the heading. */
  items?: readonly BannerChecklistItem[]
  /** Checklist tone only — icon glyph, defaults to '!'. */
  icon?: ReactNode
  /** Free-form body content — shown for non-checklist tones, or alongside
   *  the heading+items inside checklist tone. */
  children?: ReactNode
  'data-testid'?: string
}

const TONE_CLASS: Record<BannerTone, string> = {
  error: styles.bannerError,
  warning: styles.bannerWarning,
  info: styles.bannerInfo,
  checklist: styles.bannerChecklist,
}

/**
 * Banner — inline message block for form-level errors, warnings, info notes,
 * and (via `tone='checklist'`) the "before you save" issue list. The
 * checklist variant renders a leading icon, heading, and bulleted item list
 * with optional per-item click handlers for quick navigation.
 */
export const Banner: FC<BannerProps> = ({ tone = 'error', heading, items, icon, children, 'data-testid': testid }) => {
  const role = tone === 'error' ? 'alert' : 'status'
  const cls = cx(styles.banner, TONE_CLASS[tone])
  if (tone !== 'checklist') {
    return (
      <div className={cls} role={role} data-testid={testid}>
        {children}
      </div>
    )
  }
  return (
    <div className={cls} role={role} data-testid={testid}>
      <span
        className={styles.bannerChecklistIcon}
        aria-hidden='true'
        data-testid={testid != null ? `${testid}-icon` : undefined}
      >
        {icon ?? '!'}
      </span>
      <div className={styles.bannerChecklistBody}>
        {heading != null && (
          <h4 className={styles.bannerChecklistHeading} data-testid={testid != null ? `${testid}-heading` : undefined}>
            {heading}
          </h4>
        )}
        {items !== undefined && items.length > 0 && (
          <ul className={styles.bannerChecklistList}>
            {items.map((it) => (
              <li key={it.id}>
                {it.onClick !== undefined ? (
                  <Button
                    variant='ghost'
                    size='bare'
                    className={styles.bannerChecklistLink}
                    onClick={it.onClick}
                    data-testid={testid != null ? `${testid}-item-${it.id}` : `banner-item-${it.id}`}
                  >
                    {it.label}
                  </Button>
                ) : (
                  <span data-testid={testid != null ? `${testid}-item-${it.id}` : undefined}>{it.label}</span>
                )}
              </li>
            ))}
          </ul>
        )}
        {children}
      </div>
    </div>
  )
}
