import type { FC, ReactNode } from 'react'
import styles from './EditorSection.module.css'

/** Props for the EditorSection primitive. */
export interface EditorSectionProps {
  /** Uppercase section title rendered as an h3. */
  title: string
  /** Muted supporting copy shown beneath the title. */
  subtitle?: ReactNode
  /** Right-aligned slot in the section head (toolbars, actions, badges). */
  actions?: ReactNode
  /** Drop the divider above this section — use for the first section inside an EditorSurface. */
  flushTop?: boolean
  /** Zero-pad the body so callers can place full-bleed children (e.g. a DistributionPanel). */
  bodyFlush?: boolean
  /** Tighten the head padding when the body renders its own top-divider. */
  headTight?: boolean
  /**
   * Optional anchor id. When set, the root carries `data-anchor-target="<id>"`
   * so a sibling `<SectionAnchors>` nav can `scrollIntoView` it.
   */
  anchorId?: string
  children: ReactNode
  /** Root test id. */
  'data-testid': string
}

/**
 * EditorSection — a titled section inside an `EditorSurface`. Renders an
 * UPPERCASE h3 + muted subtitle + right-aligned `actions` slot, followed by
 * a padded body containing `children`. Sections stack vertically and are
 * separated by a 1px top border; pass `flushTop` on the first one to drop
 * the border and sit flush against the `EmbeddedHeader`.
 */
export const EditorSection: FC<EditorSectionProps> = ({
  title,
  subtitle,
  actions,
  flushTop = false,
  bodyFlush = false,
  headTight = false,
  anchorId,
  children,
  'data-testid': testid,
}) => {
  const rootCls = [styles.editorSection]
  if (flushTop) rootCls.push(styles.editorSectionFlushTop)
  const headCls = [styles.editorSectionHead]
  if (headTight) headCls.push(styles.editorSectionHeadTight)
  const bodyCls = [styles.editorSectionBody]
  if (bodyFlush) bodyCls.push(styles.editorSectionBodyFlush)
  const anchorAttr = anchorId !== undefined && anchorId.length > 0 ? { 'data-anchor-target': anchorId } : {}
  return (
    <div className={rootCls.join(' ')} data-testid={testid} {...anchorAttr}>
      <div className={headCls.join(' ')}>
        <div className={styles.editorSectionTitleBlock}>
          <h3 className={styles.editorSectionTitle} data-testid={`${testid}-title`}>
            {title}
          </h3>
          {subtitle !== undefined && (
            <p className={styles.editorSectionSubtitle} data-testid={`${testid}-subtitle`}>
              {subtitle}
            </p>
          )}
        </div>
        {actions !== undefined && (
          <div className={styles.editorSectionActions} data-testid={`${testid}-actions`}>
            {actions}
          </div>
        )}
      </div>
      <div className={bodyCls.join(' ')} data-testid={`${testid}-body`}>
        {children}
      </div>
    </div>
  )
}
