import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { buildErrorTabDefinitions, Button, Tabs } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { useMemo, useState, type FC } from 'react'
import { AvailabilityTab } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/tabs/AvailabilityTab'
import { GeneralTab } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/tabs/GeneralTab'
import { ImagesTab } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/tabs/ImagesTab'
import {
  buildTemplateIssues,
  countTemplateTabErrors,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/validation/issues'
import {
  TAB_KEYS,
  TAB_LABELS,
  type TabKey,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import {
  useEditorState,
  type EditorState,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/bridge/useEditorState'

const ENTITY_LABEL = 'random reward template'
const CREATE_LABEL = 'Create template'

/**
 * RandomRewardTemplateEditor — standalone admin editor for a random-reward
 * campaign template (mystery chest / wheel / scratch card tied to a prize
 * table + placements + availability window). Mirrors prod admin
 * SaveRandomRewardTemplateRequest byte-for-byte + prod's Duplicate and
 * Remove-Instances side actions.
 *
 * Composes the canonical 2026 chrome via `<EditorChrome>` (surface +
 * header + load shell + save-error banner + dialog slot + footer +
 * checklist) wrapping `Tabs` + an `EditorSection` stack.
 */
export const RandomRewardTemplateEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 70 })
  const state = useEditorState()
  const [tab, setTab] = useState<TabKey>('general')

  const tabErrors = useMemo(() => countTemplateTabErrors(state.errors), [state.errors])
  // Show validation errors immediately in edit mode (before any user edit) so
  // a user re-saving an existing record can't silently re-publish a record
  // that's already invalid against current rules.
  const showErrors = state.entity.dirty || state.entity.isEdit
  const tabDefs = useMemo(
    () =>
      buildErrorTabDefinitions({
        ids: TAB_KEYS,
        labels: TAB_LABELS,
        errors: tabErrors,
        showErrors,
      }),
    [tabErrors, showErrors],
  )

  const issues = useMemo(() => buildTemplateIssues(state.errors), [state.errors])
  const hasExtras = state.entity.isEdit || state.inputs.instanceCount > 0
  return (
    <EditorChrome
      state={state}
      testId='random-reward-template-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading random reward template…'
      notFoundLabel='No random reward template with that code.'
      subtitleOf={textFieldSubtitle('name')}
      hints={{
        newMode: 'Fill General + pick at least one placement. Availability has sensible defaults.',
        dirtyNew: 'Save to create the template.',
      }}
      checklist={{
        show: showErrors,
        issues,
        testId: 'rrt-checklist',
      }}
      extraActions={hasExtras ? <FooterExtras state={state} /> : undefined}
      extraDialogs={state.removeDialog.dialog}
    >
      <Tabs data-testid='rrt-tab' tabs={tabDefs} value={tab} onChange={setTab} />
      <TabBody tab={tab} state={state} />
    </EditorChrome>
  )
}

/** Props for the editor's active-tab body switch. */
interface TabBodyProps {
  tab: TabKey
  state: EditorState
}

/** Renders the General / Availability / Images tab body for the active tab. */
const TabBody: FC<TabBodyProps> = ({ tab, state }) => {
  const { entity, errors, inputs, onMiniGameTypeChange } = state
  if (tab === 'general') {
    return (
      <GeneralTab
        value={entity.value}
        errors={errors}
        onChange={entity.patch}
        catalogErrors={{
          miniGameTypes: inputs.miniGameTypes.error,
          miniGameThemes: inputs.miniGameThemes.error,
          prizeTables: inputs.prizeTables.error,
          placementTypes: inputs.placementTypes.error,
        }}
        miniGameTypes={inputs.miniGameTypes.data}
        miniGameThemes={inputs.miniGameThemes}
        prizeTables={inputs.prizeTables}
        placementTypes={inputs.placementTypes.data}
        tagSuggestions={inputs.tagSuggestions}
        onMiniGameTypeChange={onMiniGameTypeChange}
      />
    )
  }
  if (tab === 'availability') {
    return <AvailabilityTab value={entity.value} errors={errors} onChange={entity.patch} />
  }
  return <ImagesTab value={entity.value} errors={errors} onChange={entity.patch} />
}

/** Props for the footer's extra-actions cluster (duplicate / remove). */
interface FooterExtrasProps {
  state: EditorState
}

/** Renders edit-mode-only buttons (Remove Instances + Duplicate). */
const FooterExtras: FC<FooterExtrasProps> = ({ state }) => {
  const canRemove = state.entity.isEdit && state.inputs.instanceCount > 0
  if (!state.entity.isEdit && !canRemove) return null
  return (
    <>
      {canRemove && (
        <Button data-testid='rrt-remove-instances' variant='ghost' onClick={state.onRemoveInstances}>
          {`Remove Instances (${String(state.inputs.instanceCount)})`}
        </Button>
      )}
      {state.entity.isEdit && (
        <Button data-testid='rrt-duplicate' variant='secondary' onClick={state.onDuplicate}>
          Duplicate
        </Button>
      )}
    </>
  )
}
