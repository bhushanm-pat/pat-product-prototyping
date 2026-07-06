import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { buildErrorTabDefinitions, Tabs, type TabDefinition } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { useCallback, useMemo, useState, type FC } from 'react'
import { isEditableBranch } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/branch'
import {
  buildThemeIssues,
  countThemeTabErrors,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/validation/issues'
import { ConfigurationTab } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/tabs/ConfigurationTab'
import { GeneralTab } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/tabs/GeneralTab'
import { ImagesTab } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/tabs/ImagesTab'
import {
  TAB_KEYS,
  TAB_LABELS,
  type FigmaWheelInfo,
  type TabKey,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/types'
import {
  useEditorState,
  type EditorState,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/bridge/useEditorState'

const ENTITY_LABEL = 'random reward theme'
const CREATE_LABEL = 'Create theme'

/**
 * RandomRewardThemeEditor — admin editor for a random-reward mini-game
 * theme. Three tabs (General / Images / Configuration) rendered inside
 * the canonical 2026 chrome (`<EditorChrome>`). The header deliberately
 * omits the code pill (theme codes aren't user-facing — passes
 * `code={null}`).
 *
 * Branch model — see `branch.ts`:
 *   - figma-wheel    → 13 image slots on Images, theme JSON on Configuration.
 *   - mystery-chest  → empty state on Images (assets live in the JSON),
 *                      a single JSON textarea on Configuration, clone
 *                      affordance on General.
 *   - hidden / none  → informational banners + save blocked.
 *
 * Save payload is the same flat shape production Retool V2 sends
 * (`buildSavePayload` in types.ts). Demo OpenAPI Edge Functions call
 * Supabase RPCs only as scaffolding — the wire body is identical.
 */
export const RandomRewardThemeEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const state = useEditorState()
  const [tab, setTab] = useState<TabKey>('general')

  const tabErrors = useMemo(() => countThemeTabErrors(state.errors), [state.errors])
  // Show validation errors immediately in edit mode (before any user edit) so
  // a user re-saving an existing record can't silently re-publish a record
  // that's already invalid against current rules.
  const showErrors = state.entity.dirty || state.entity.isEdit
  const tabDefs = useMemo<readonly TabDefinition<TabKey>[]>(
    () => buildTabDefs(state, tabErrors, showErrors),
    [state, tabErrors, showErrors],
  )

  const issueCount = useMemo(
    () => (showErrors ? tabErrors.general + tabErrors.images + tabErrors.configuration : 0),
    [tabErrors, showErrors],
  )
  const issues = useMemo(() => buildThemeIssues(state.errors), [state.errors])
  return (
    <EditorChrome
      state={state}
      testId='random-reward-theme-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading random reward theme…'
      notFoundLabel='No random reward theme with that code.'
      subtitleOf={textFieldSubtitle('name')}
      code={null}
      saveValid={state.entity.isValid && isEditableBranch(state.branch)}
      hints={{
        newMode: 'Name the theme, pick a mini-game, and fill its Configuration JSON.',
        dirtyNew: 'Save to create the theme.',
      }}
      checklist={{
        show: showErrors,
        issues,
        testId: 'rrth-checklist',
      }}
      issueCount={issueCount}
      extraDialogs={state.overwriteDialog.dialog}
    >
      <Tabs data-testid='rrth-tab' tabs={tabDefs} value={tab} onChange={setTab} />
      <TabBody tab={tab} state={state} />
    </EditorChrome>
  )
}

/** Build tab definitions for the theme editor (labels, badges, disabled). */
function buildTabDefs(
  state: EditorState,
  tabErrors: Readonly<Record<TabKey, number>>,
  showErrors: boolean,
): readonly TabDefinition<TabKey>[] {
  const editable = isEditableBranch(state.branch)
  return buildErrorTabDefinitions({
    ids: TAB_KEYS,
    labels: TAB_LABELS,
    errors: tabErrors,
    showErrors,
  }).map((tab) => ({
    ...tab,
    disabled: tab.id !== 'general' && !editable,
  }))
}

/** Props for the active-tab body switch in the theme editor. */
interface TabBodyProps {
  tab: TabKey
  state: EditorState
}

/** Renders the General / Images / Configuration tab body for the active tab. */
const TabBody: FC<TabBodyProps> = ({ tab, state }) => {
  const onFigmaWheelChange = useCallback(
    (next: FigmaWheelInfo) => state.entity.patch({ figmaWheelInfo: next }),
    [state.entity],
  )
  const onDetailsJsonChange = useCallback((next: string) => state.entity.patch({ detailsJson: next }), [state.entity])
  if (tab === 'general') {
    return (
      <GeneralTab
        value={state.entity.value}
        errors={state.errors}
        isEdit={state.entity.isEdit}
        branch={state.branch}
        miniGames={state.inputs.miniGames.data}
        miniGamesLoading={state.inputs.miniGames.isLoading}
        miniGamesError={state.inputs.miniGames.error}
        clone={state.clone}
        onNameChange={state.onNameChange}
        onFeatureKeyChange={(k) => state.entity.patch({ featureKey: k })}
        onMiniGameChange={state.onMiniGameChange}
      />
    )
  }
  if (tab === 'images') {
    return (
      <ImagesTab
        branch={state.branch}
        figmaWheel={state.entity.value.figmaWheelInfo}
        figmaWheelErrors={state.errors.figmaWheel}
        onFigmaWheelChange={onFigmaWheelChange}
      />
    )
  }
  return (
    <ConfigurationTab
      branch={state.branch}
      figmaWheel={state.entity.value.figmaWheelInfo}
      figmaWheelJsonError={state.errors.figmaWheel?.figmaWheelThemeJson ?? null}
      detailsJson={state.entity.value.detailsJson}
      detailsJsonError={state.errors.detailsJson}
      onFigmaWheelChange={onFigmaWheelChange}
      onDetailsJsonChange={onDetailsJsonChange}
    />
  )
}
