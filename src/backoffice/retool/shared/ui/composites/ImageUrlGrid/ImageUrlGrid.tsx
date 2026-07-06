import type { CSSProperties, FC, ReactNode } from 'react'
import styles from './ImageUrlGrid.module.css'

/** Props for the shared <ImageUrlGrid> container. */
export interface ImageUrlGridProps {
  /** Section heading — rendered UPPERCASE in the card banner. */
  heading: string
  /** Optional muted description shown right-aligned on the banner row. */
  description?: string
  /**
   * Optional anchor id. When set, the grid root carries
   * `data-anchor-target="<id>"` so a sibling `<SectionAnchors>` nav can
   * scroll-jump to it. Omit when no anchor navigation is used.
   */
  anchorId?: string
  /** Right-aligned header slot (badges, error counts, toolbar chips). */
  headerRight?: ReactNode
  /** Minimum column width in px — tunes how densely items pack. Defaults to 320. */
  minColumnPx?: number
  /** Items to render inside the grid. Typically `<ImageUrlSlot>` elements. */
  children: ReactNode
  /** Root testid. */
  'data-testid': string
}

/**
 * ImageUrlGrid — titled card container for a grid of `<ImageUrlSlot>`
 * rows. Renders a bordered card with a pale-banner header (UPPERCASE
 * heading left, muted description right) above a responsive grid body.
 * Columns reflow between `minColumnPx` and the available width.
 */
export const ImageUrlGrid: FC<ImageUrlGridProps> = ({
  heading,
  description,
  anchorId,
  headerRight,
  minColumnPx,
  children,
  'data-testid': testid,
}) => {
  const itemsStyle: CSSProperties | undefined =
    minColumnPx !== undefined && minColumnPx > 0
      ? ({
          ['--image-url-grid-min' as string]: `${String(minColumnPx)}px`,
        } as CSSProperties)
      : undefined

  const anchorAttr = anchorId !== undefined && anchorId.length > 0 ? { 'data-anchor-target': anchorId } : {}

  const hasDescription = description !== undefined && description.length > 0
  const hasHeaderRight = headerRight !== undefined

  return (
    <section className={styles.grid} data-testid={testid} {...anchorAttr}>
      <header className={styles.header}>
        <div className={styles.headerMain}>
          <h4 className={styles.heading} data-testid={`${testid}-heading`}>
            {heading}
          </h4>
        </div>
        {hasDescription && (
          <span className={styles.description} data-testid={`${testid}-description`}>
            {description}
          </span>
        )}
        {hasHeaderRight && (
          <div className={styles.headerRight} data-testid={`${testid}-header-right`}>
            {headerRight}
          </div>
        )}
      </header>
      <div className={styles.items} style={itemsStyle} data-testid={`${testid}-items`}>
        {children}
      </div>
    </section>
  )
}
