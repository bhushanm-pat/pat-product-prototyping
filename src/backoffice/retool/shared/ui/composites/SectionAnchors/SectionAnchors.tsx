import type { FC, ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './SectionAnchors.module.css'

/** Definition for one anchor section inside a long card. */
export interface SectionAnchor {
  /** Stable slug — also the DOM id of the target section + part of testids. */
  id: string
  /** Label shown in the nav and as the section heading. */
  label: string
  /** Count of errors inside this section. When > 0, a red badge is shown
   *  both on the nav chip and next to the section title. */
  errorCount?: number
}

/** Props for the SectionAnchors nav row primitive. */
export interface SectionAnchorsProps {
  /** Anchor definitions. */
  anchors: readonly SectionAnchor[]
  /** Optional label rendered at the start of the nav (e.g. "Jump to"). */
  navLabel?: string
  /** Root testid. Section target ids are derived from anchor slug. */
  'data-testid': string
}

/**
 * SectionAnchors — sticky "jump to" nav row rendered at the top of a long
 * card. Each chip clicks to `scrollIntoView` the matching section registered
 * via `SectionAnchorTarget`. Error counts bubble to a red badge on the chip
 * so users can see which subsection needs attention without scrolling.
 *
 * Use with `SectionAnchorTarget` to mark each scrollable section:
 *
 *   <SectionAnchors anchors={...} data-testid="anchors" />
 *   <SectionAnchorTarget anchorId="images" title="Images" data-testid="anchors">...</SectionAnchorTarget>
 */
export const SectionAnchors: FC<SectionAnchorsProps> = ({ anchors, navLabel = 'Jump to', 'data-testid': testid }) => {
  const onJump = (id: string): void => {
    const el = document.querySelector<HTMLElement>(`[data-anchor-target="${id}"]`)
    if (el === null) return
    el.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }
  return (
    <nav className={styles.root} data-testid={testid} aria-label={navLabel}>
      <span className={styles.label}>{navLabel}</span>
      {anchors.map((a) => {
        const hasErrors = a.errorCount !== undefined && a.errorCount > 0
        return (
          <Button
            key={a.id}
            variant='ghost'
            size='bare'
            className={cx(styles.link, hasErrors && styles.linkActive)}
            data-testid={`${testid}-link-${a.id}`}
            onClick={() => onJump(a.id)}
          >
            {a.label}
            {hasErrors && (
              <span className={styles.badge} data-testid={`${testid}-link-${a.id}-error-count`}>
                {String(a.errorCount)}
              </span>
            )}
          </Button>
        )
      })}
    </nav>
  )
}

/** Props for the SectionAnchorTarget wrapper. */
export interface SectionAnchorTargetProps {
  /** Must match an anchor id from the companion SectionAnchors `anchors`. */
  anchorId: string
  /** Section heading shown above the body. */
  title: string
  /** Optional one-line description under the heading. */
  description?: string
  /** Optional right-aligned header slot (badges, counts). */
  headerRight?: ReactNode
  /** Section body. */
  children: ReactNode
  /** Root testid for the target wrapper — useful for tests. */
  'data-testid': string
}

/**
 * SectionAnchorTarget — renders a labeled `<section>` with a
 * `scroll-margin-top` so the SectionAnchors `scrollIntoView` doesn't slip
 * the heading under the sticky nav.
 */
export const SectionAnchorTarget: FC<SectionAnchorTargetProps> = ({
  anchorId,
  title,
  description,
  headerRight,
  children,
  'data-testid': testid,
}) => (
  <section className={styles.section} data-anchor-target={anchorId} data-testid={testid}>
    <header className={styles.sectionHeader}>
      <h4 className={styles.sectionTitle}>{title}</h4>
      <div>
        {description !== undefined && description.length > 0 && (
          <span className={styles.sectionDescription}>{description}</span>
        )}
        {headerRight}
      </div>
    </header>
    {children}
  </section>
)
