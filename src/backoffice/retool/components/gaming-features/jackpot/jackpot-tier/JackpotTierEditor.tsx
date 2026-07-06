import { Retool } from '@tryretool/custom-component-support'
import { type FC, useMemo } from 'react'
import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { Banner } from '@/backoffice/retool/shared/ui'
import { buildTierIssues } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/validation/issues'
import { useEditorState } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/bridge/useEditorState'
import { JACKPOT_TIER_TESTID_PREFIX } from './JackpotTierEditor.model'
import { JackpotTierEditorBody } from './JackpotTierEditor.sections'

const ENTITY_LABEL = 'jackpot tier'
const CREATE_LABEL = 'Create tier'

/**
 * JackpotTierEditor — admin editor for one jackpot tier
 * (`uam.jackpot_templates` row). Mirrors the prod retool's
 * `JackpotTemplatesCreateForm2` (create) + `JackpotTemplatesEditForm2`
 * (edit) merged into a single React editor. The conditional
 * community-distribution block + must-drop unit conversion replace prod's
 * `MustDropTransformer.js` + `transformer7.js`.
 *
 * The editor surfaces a `preferenceDisabled` banner when the last save
 * RPC reported the parent preference auto-disabled (per
 * `TUpdateJackpotTemplateResponse.preferenceDisabled`).
 */
export const JackpotTierEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 70 })
  const state = useEditorState()
  const showErrors = state.entity.dirty || state.entity.isEdit
  const issues = useMemo(() => buildTierIssues(state.errors), [state.errors])
  return (
    <EditorChrome
      state={state}
      testId='jackpot-tier-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading jackpot tier…'
      notFoundLabel='No jackpot tier with that id.'
      subtitleOf={textFieldSubtitle('title')}
      checklist={{
        show: showErrors,
        issues,
        testId: `${JACKPOT_TIER_TESTID_PREFIX}-checklist`,
      }}
      headerExtras={
        state.inputs.preferenceDisabled ? (
          <Banner tone='warning' data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-preference-disabled-banner`}>
            Saving this tier auto-disabled the parent preference (no active tier remains, or a single-type preference
            now has more than one active tier).
          </Banner>
        ) : null
      }
    >
      <JackpotTierEditorBody state={state} />
    </EditorChrome>
  )
}
