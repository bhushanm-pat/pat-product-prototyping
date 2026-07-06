/**
 * PlacePuzzleTemplateEditor — admin form for the prod "Meta Game / Place
 * Puzzle" template surface. Replaces the prod Retool form
 * (`PuzzleGameConfigContainer.rsx`) with a typed React component while
 * preserving the prod admin DTO byte-for-byte. Save is wired through the
 * two-phase chain: rewardAtomsSave (Phase A) → splice rewardCodes →
 * placePuzzleTemplatesSave (Phase B).
 *
 * Composes the canonical 2026 chrome via `<EditorChrome>` (surface +
 * header + load shell + save-error banner + dialog slot + footer +
 * checklist) wrapping the field sections. Editor-mode and validity
 * overrides cover the assigned-instance lock (production blocks edits
 * after assignment).
 */

import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { Banner, Button } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { useMemo, type FC } from 'react'
import {
  BasicsSection,
  HowToPlaySection,
  OverlayImagesSection,
  ProgressBackgroundSection,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/sections/GeneralFields'
import { LevelsSection } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/sections/LevelsSection'
import { ActionTargetsSection } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/sections/ActionTargetsSection'
import { buildPlacePuzzleIssues } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/validation/checklist'
import {
  useEditorState,
  type PlacePuzzleEditorState,
} from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/bridge/useEditorState'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/meta-game/place-puzzle-template/PlacePuzzleTemplateEditor.module.css'

const ENTITY_LABEL = 'place-puzzle template'
const CREATE_LABEL = 'Create place-puzzle template'

/** Module-level empty-errors object used in pre-edit mode (when
 *  `showErrors` is false). Stable identity → no per-render churn. */
const EMPTY_ERRORS: TemplateErrors = {
  perLevel: {},
  perActionTarget: {},
}

/** Top-level editor component. */
export const PlacePuzzleTemplateEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 20, defaultHeight: 90 })
  const state = useEditorState()
  const isEdit = state.entity.value.templateCode !== null && state.entity.value.templateCode.length > 0
  const isInstanceLocked = isEdit && state.entity.value.instanceCount > 0
  const showErrors = state.entity.dirty || isEdit
  const includeValidationIssues = showErrors || !state.entity.isValid
  const issues = useMemo(
    () =>
      buildPlacePuzzleIssues({
        errors: state.errors,
        showErrors: includeValidationIssues,
        isAssignedLocked: isInstanceLocked,
        instanceCount: state.entity.value.instanceCount,
      }),
    [state.errors, includeValidationIssues, isInstanceLocked, state.entity.value.instanceCount],
  )
  return (
    <EditorChrome
      state={state}
      testId='place-puzzle-template-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading place-puzzle template…'
      notFoundLabel='No place-puzzle template with that code.'
      subtitleOf={textFieldSubtitle('name')}
      isEdit={isEdit}
      code={state.entity.value.templateCode ?? null}
      saveValid={state.entity.isValid && !isInstanceLocked}
      hints={{
        newMode: 'Configure the levels and required URL fallback, then save.',
        dirtyNew: 'Save to create this place-puzzle template.',
        dirtyEdit: 'Save to publish your changes.',
        invalid: isInstanceLocked ? 'Templates with existing instances cannot be edited.' : undefined,
      }}
      checklist={{
        show: true,
        issues,
        testId: 'ppt-checklist',
      }}
      extraActions={
        isEdit ? (
          <Button data-testid='ppt-duplicate' variant='secondary' onClick={state.onDuplicate}>
            Duplicate
          </Button>
        ) : undefined
      }
      extraDialogs={
        <>
          {state.removeLevelDialog.dialog}
          {state.removeTargetDialog.dialog}
        </>
      }
    >
      <EditorBody state={state} showErrors={showErrors} isAssignedLocked={isInstanceLocked} />
    </EditorChrome>
  )
}

/** Body — sections rendered between the chrome header and footer. */
interface EditorBodyProps {
  state: PlacePuzzleEditorState
  showErrors: boolean
  isAssignedLocked: boolean
}

/** Renders the General / Common Backgrounds / Levels / Action Targets sections
 *  between the editor's chrome header and footer. Mirrors prod retool's
 *  PlacePuzzleTemplatesContainer (form layout). */
const EditorBody: FC<EditorBodyProps> = ({ state, showErrors, isAssignedLocked }) => {
  const { entity, errors } = state
  const onPatch = entity.patch
  const onChange = (next: typeof entity.value): void => {
    entity.setValue(() => next)
  }
  const liveErrors = showErrors ? errors : EMPTY_ERRORS
  return (
    <>
      {isAssignedLocked && (
        <Banner tone='warning' data-testid='ppt-instance-lock'>
          This template has {state.entity.value.instanceCount} instance(s). Production blocks edits after instance
          creation; duplicate it to create a new version.
        </Banner>
      )}
      <fieldset className={styles.lockedFieldset} data-testid='ppt-edit-lock-fieldset' disabled={isAssignedLocked}>
        <BasicsSection value={entity.value} errors={liveErrors} onPatch={onPatch} />
        <HowToPlaySection value={entity.value} errors={liveErrors} onPatch={onPatch} />
        <OverlayImagesSection value={entity.value} errors={liveErrors} onPatch={onPatch} />
        <ProgressBackgroundSection value={entity.value} errors={liveErrors} onPatch={onPatch} />
        <LevelsSection
          value={entity.value}
          errors={liveErrors}
          pickerConfig={state.pickerConfig}
          removeDialog={state.removeLevelDialog}
          onChange={onChange}
        />
        <ActionTargetsSection
          value={entity.value}
          errors={liveErrors}
          offerPicker={state.catalogs.offerPicker}
          questlineTemplatePicker={state.catalogs.questlineTemplatePicker}
          chainOfferTemplatePicker={state.catalogs.chainOfferTemplatePicker}
          onChange={onChange}
        />
      </fieldset>
    </>
  )
}
