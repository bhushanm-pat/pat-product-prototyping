import { useMemo, type FC } from 'react'
import { Retool } from '@tryretool/custom-component-support'
import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import type { ValidationIssue } from '@/backoffice/retool/shared/ui'
import {
  AchievementSection,
  GeneralSection,
  RulesSection,
} from '@/backoffice/retool/components/gaming-features/gamification/gamification-config-editor/sections/GamificationConfigSections'
import {
  useEditorState,
  type ConfigErrors,
} from '@/backoffice/retool/components/gaming-features/gamification/gamification-config-editor/bridge/useEditorState'

const ENTITY_LABEL = 'gamification config'
const CREATE_LABEL = 'Create config'

/** Retool-backed editor for one gamification suite config row. */
export const GamificationConfigEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 60 })
  const state = useEditorState()
  const showErrors = state.entity.dirty || state.entity.isEdit
  const issues = useMemo(() => buildIssues(state.errors), [state.errors])
  return (
    <EditorChrome
      state={state}
      testId='gamification-config-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading gamification config…'
      notFoundLabel='No gamification config with that code.'
      subtitleOf={textFieldSubtitle('name')}
      code={state.entity.value.code.length > 0 ? state.entity.value.code : null}
      hints={{
        newMode: 'Name the config, choose the system, then define rule and output.',
        dirtyNew: 'Save to create this gamification config.',
        dirtyEdit: 'Save to publish your changes.',
      }}
      checklist={{
        show: showErrors,
        issues,
        testId: 'gamification-config-checklist',
      }}
    >
      <GeneralSection config={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
      {state.entity.value.system === 'Achievements' && (
        <AchievementSection config={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
      )}
      <RulesSection config={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
    </EditorChrome>
  )
}

function buildIssues(errors: ConfigErrors): readonly ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (errors.name !== undefined) {
    issues.push({
      id: 'name',
      message: errors.name,
      targetTestId: 'gamification-config-name',
    })
  }
  if (errors.system !== undefined) {
    issues.push({
      id: 'system',
      message: errors.system,
      targetTestId: 'gamification-config-system',
    })
  }
  if (errors.owner !== undefined) {
    issues.push({
      id: 'owner',
      message: errors.owner,
      targetTestId: 'gamification-config-owner',
    })
  }
  return issues
}
