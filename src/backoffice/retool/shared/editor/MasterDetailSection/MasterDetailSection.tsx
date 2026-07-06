import { Banner, ListDetail, type ListDetailProps, type ListDetailRowRender } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor/EditorSection/EditorSection'
import type { FC, ReactNode } from 'react'
import styles from './MasterDetailSection.module.css'

/**
 * Props for the MasterDetailSection composition. Accepts every prop the
 * inner `ListDetail` accepts (apart from the always-on `flushMaster`),
 * plus the section-level title / subtitle / actions / banner / pre-list
 * slots.
 */
export interface MasterDetailSectionProps<T> extends Omit<ListDetailProps<T>, 'flushMaster'> {
  /** Section title — rendered uppercase by EditorSection. */
  title: string
  /** Muted helper copy under the title. */
  subtitle?: ReactNode
  /** Right-aligned head slot — toolbars, import buttons, badges. */
  actions?: ReactNode
  /** Optional list-level error message rendered as a Banner above the list. */
  errorMessage?: ReactNode
  /** Stable testid suffix for the error banner — defaults to `${data-testid}-banner`. */
  errorMessageTestid?: string
  /** Optional content rendered between the error banner and the list (e.g. `<DistributionBar>`). */
  beforeList?: ReactNode
  /** Drop the divider above this section. Use on the first section in a tab. */
  flushTop?: boolean
  /** Optional anchor id for `<SectionAnchors>` nav. */
  anchorId?: string
  /** Section root data-testid (e.g. `editor-section-prize-items`). */
  sectionTestid: string
}

/**
 * MasterDetailSection — the canonical "section with master/detail list"
 * composition. Renders an `EditorSection` (title + subtitle + actions slot)
 * with an optional list-level error banner, an optional pre-list slot
 * (e.g. DistributionBar), and a flush-master `ListDetail` underneath.
 *
 * Used wherever an editor renders a numbered list of items where each row
 * has a detail pane: prize items, chain-offer map items, loyalty levels /
 * events / encouragements, questline quests / milestones. Replaces ad-hoc
 * `EditorSection` + `Banner` + `ListDetail` compositions across the
 * gaming-features editors so they share one design language.
 */
export function MasterDetailSection<T>(props: MasterDetailSectionProps<T>): ReturnType<FC> {
  const {
    title,
    subtitle,
    actions,
    errorMessage,
    errorMessageTestid,
    beforeList,
    flushTop = false,
    anchorId,
    sectionTestid,
    'data-testid': listTestid,
    ...listProps
  } = props
  return (
    <EditorSection
      flushTop={flushTop}
      bodyFlush
      title={title}
      subtitle={subtitle}
      actions={actions}
      anchorId={anchorId}
      data-testid={sectionTestid}
    >
      {errorMessage !== undefined && (
        <div className={styles.banner}>
          <Banner tone='warning' data-testid={errorMessageTestid ?? `${listTestid}-banner`}>
            {errorMessage}
          </Banner>
        </div>
      )}
      {beforeList !== undefined && <div className={styles.beforeList}>{beforeList}</div>}
      <div className={styles.body}>
        <ListDetail<T> {...listProps} flushMaster data-testid={listTestid} />
      </div>
    </EditorSection>
  )
}

export type { ListDetailRowRender }
