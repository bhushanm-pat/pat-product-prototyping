import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { Retool } from '@tryretool/custom-component-support'
import { useMemo, type FC } from 'react'
import { useEditorState } from '@/backoffice/retool/components/gaming-features/rewards/reward-template-editor/bridge/useEditorState'
import {
  GeneralSection,
  RewardsSection,
} from '@/backoffice/retool/components/gaming-features/rewards/reward-template-editor/sections/RewardTemplateSections'
import { buildBundleIssues } from '@/backoffice/retool/components/gaming-features/rewards/reward-template-editor/validation/issues'

const ENTITY_LABEL = 'reward template'
const CREATE_LABEL = 'Create template'

/**
 * RewardTemplateEditor — admin form for a reward bundle (one or more
 * atomic rewards delivered together). Mirrors prod
 * `SaveRewardBundleRequest` byte-for-byte.
 *
 * Composes the canonical 2026 chrome via `<EditorChrome>` (surface +
 * header + load shell + save-error banner + dialog slot + footer +
 * checklist) wrapping a General card + a Rewards card. Contract:
 * docs/reports/editor-state-contract.md.
 */
export const RewardTemplateEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 60 })
  const state = useEditorState()
  // Show validation errors immediately in edit mode (before any user edit) so
  // a user re-saving an existing record can't silently re-publish a record
  // that's already invalid against current rules. Do NOT relax this to
  // `dirty || submitAttempted` — that would mask drift between a record and
  // tightened validators.
  const showErrors = state.entity.dirty || state.entity.isEdit
  const issues = useMemo(() => buildBundleIssues(state.errors), [state.errors])
  return (
    <EditorChrome
      state={state}
      testId='reward-template-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading reward template…'
      notFoundLabel='No reward template with that code.'
      subtitleOf={textFieldSubtitle('name')}
      hints={{
        newMode: 'Add a name and at least one reward to get started.',
        dirtyNew: 'Save to create the template.',
      }}
      checklist={{
        show: showErrors,
        issues,
        testId: 'rt-checklist',
      }}
    >
      <GeneralSection bundle={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
      <RewardsSection
        bundle={state.entity.value}
        errors={state.errors}
        pickerConfig={state.pickerConfig}
        onRewardsChange={state.onRewardsChange}
      />
    </EditorChrome>
  )
}
