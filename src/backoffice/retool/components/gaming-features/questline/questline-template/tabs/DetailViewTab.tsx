/**
 * DetailViewTab — presentation mode for the questline (list, popup, figma,
 * …). Owns every image-URL field on the questline root (list header + figma
 * images) and the "link back" dropdown that points the completion screen to
 * another questline.
 */

import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { FC } from 'react'
import {
  ensureFigmaImagesAligned,
  stripHiddenDetailViewFields,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/helpers'
import type { QuestlineRetoolInputs } from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/retoolBridge'
import {
  type DetailView,
  type DetailViewType,
  type QuestlineTemplate,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/questline/questline-template/QuestlineTemplateEditor.module.css'
import { FigmaImagesCard, LinkBackRow, ListHeaderRow, TypeAndThemeRow } from './DetailViewTab.sections'

/** Props for `DetailViewTab`. */
export interface DetailViewTabProps {
  value: QuestlineTemplate
  errors: TemplateErrors
  catalogs: QuestlineRetoolInputs['catalogs']
  onChange: (patch: Partial<QuestlineTemplate>) => void
}

/** DetailView tab root. */
export const DetailViewTab: FC<DetailViewTabProps> = ({ value, errors, catalogs, onChange }) => {
  const dv = value.detailView
  const dvErr = errors.detailViewErrors
  const showSequentialSlimFields = value.questlineType === 'SEQUENTIAL_SLIM_QUEST'
  const setType = (next: DetailViewType): void => {
    const detailView: DetailView = { ...dv, type: next }
    const aligned = ensureFigmaImagesAligned(stripHiddenDetailViewFields({ ...value, detailView }))
    onChange({ detailView: aligned.detailView })
  }
  const patchDv = (p: Partial<DetailView>): void => {
    const next = stripHiddenDetailViewFields({
      ...value,
      detailView: { ...dv, ...p },
    })
    onChange({ detailView: next.detailView })
  }

  return (
    <div className={styles.cardStack}>
      <EditorSection
        flushTop
        title='Detail view'
        subtitle='Controls how the completion screen renders. Figma presets ship extra image slots.'
        data-testid='editor-section-detail-view'
      >
        <TypeAndThemeRow dv={dv} dvErr={dvErr} setType={setType} patchDv={patchDv} />
        <ListHeaderRow dv={dv} dvErr={dvErr} patchDv={patchDv} showCompletedHeader={showSequentialSlimFields} />
        {showSequentialSlimFields && (
          <LinkBackRow dv={dv} dvErr={dvErr} patchDv={patchDv} catalog={catalogs.questlineTemplates.data} />
        )}
      </EditorSection>
      {dv.type === 'FIGMA_SIMPLE_LIST' && <FigmaImagesCard dv={dv} error={dvErr.figmaImages} onPatch={patchDv} />}
    </div>
  )
}
