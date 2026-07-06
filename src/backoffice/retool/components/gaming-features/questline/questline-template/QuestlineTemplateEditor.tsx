/**
 * QuestlineTemplateEditor — admin form for creating/editing a questline
 * template. Replaces the prod Retool form with a typed React component
 * while preserving the prod admin DTO byte-for-byte. The Retool save event
 * must run the two-phase chain documented in
 * `db/queries/reward_atoms_save.sql`.
 *
 * Composes the canonical 2026 chrome via `<EditorChrome>` (surface +
 * header + load shell + save-error banner + dialog slot + footer +
 * checklist) wrapping `Tabs` + the active tab body. Footer includes a
 * `Duplicate` extra action while editing. The `isEdit` flag is keyed off
 * the current value's templateCode (a duplicate flips the editor into
 * create-mode locally), passed via the chrome's `isEdit` override.
 */

import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { Button, Tabs } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { useCallback, useMemo, useState, type FC } from 'react'
import { AvailabilityTab } from '@/backoffice/retool/components/gaming-features/questline/questline-template/tabs/AvailabilityTab'
import { DetailViewTab } from '@/backoffice/retool/components/gaming-features/questline/questline-template/tabs/DetailViewTab'
import { GeneralTab } from '@/backoffice/retool/components/gaming-features/questline/questline-template/tabs/GeneralTab'
import { buildQuestlineIssues } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/issues'
import { MilestonesTab } from '@/backoffice/retool/components/gaming-features/questline/questline-template/tabs/MilestonesTab'
import { PlacementsTab } from '@/backoffice/retool/components/gaming-features/questline/questline-template/tabs/PlacementsTab'
import { QuestsTab } from '@/backoffice/retool/components/gaming-features/questline/questline-template/tabs/QuestsTab'
import {
  buildQuestlineTabs,
  type TabId,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/tabs'
import { TimersTab } from '@/backoffice/retool/components/gaming-features/questline/questline-template/tabs/TimersTab'
import type { QuestlineEditorState } from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/useEditorState'
import { useEditorState } from '@/backoffice/retool/components/gaming-features/questline/questline-template/bridge/useEditorState'

/** Tab identifier re-export for tests and tabs module consumers. */
export type { TabId }

const ENTITY_LABEL = 'questline template'
const CREATE_LABEL = 'Create questline'

/** Reflects the CURRENT templateCode, not the initial-load one. Duplicating
 *  a loaded template flips the editor into create-mode locally even though
 *  `useEditableEntity.isEdit` is keyed off `loaded`. */
function isEditFromValue(templateCode: string | null): boolean {
  return templateCode !== null && templateCode.length > 0
}

/** Top-level editor component. */
export const QuestlineTemplateEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 20, defaultHeight: 90 })
  const [activeTab, setActiveTab] = useState<TabId>('general')
  const onAfterDuplicate = useCallback(() => setActiveTab('general'), [])
  const state = useEditorState({ onAfterDuplicate })
  const isEdit = isEditFromValue(state.entity.value.templateCode)
  // Show validation errors immediately in edit mode (before any user edit)
  // so a user re-saving an existing record can't silently re-publish a
  // record that's already invalid against current rules.
  const showErrors = state.entity.dirty || isEdit
  const issues = useMemo(() => buildQuestlineIssues(state.errors), [state.errors])
  const tabDefs = useMemo(
    () => buildQuestlineTabs(state.entity.value, state.errors),
    [state.entity.value, state.errors],
  )
  const showRemoveInstances = isEdit && state.retractInstances.instanceCount > 0
  return (
    <EditorChrome
      state={state}
      testId='questline-template-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading questline template…'
      notFoundLabel='No questline template with that code.'
      subtitleOf={textFieldSubtitle('name')}
      isEdit={isEdit}
      code={state.entity.value.templateCode ?? null}
      hints={{
        newMode: 'Name the questline, configure placements and quests, then save to publish.',
        dirtyNew: 'Save to create this questline.',
        dirtyEdit: 'Save to publish your changes to this questline.',
      }}
      checklist={{
        show: showErrors,
        issues,
        testId: 'qt-checklist',
      }}
      extraActions={isEdit ? <FooterExtras state={state} showRemoveInstances={showRemoveInstances} /> : undefined}
      extraDialogs={
        <>
          {state.removeQuestDialog.dialog}
          {state.removeMilestoneDialog.dialog}
          {state.removeTargetDialog.dialog}
          {state.retractInstancesDialog.dialog}
        </>
      }
    >
      <Tabs<TabId> data-testid='tab' tabs={tabDefs} value={activeTab} onChange={setActiveTab} />
      <TabContent tab={activeTab} state={state} />
    </EditorChrome>
  )
}

/** Props for edit-mode footer actions. */
interface FooterExtrasProps {
  state: QuestlineEditorState
  showRemoveInstances: boolean
}

/** Renders questline edit-mode extra actions. */
const FooterExtras: FC<FooterExtrasProps> = ({ state, showRemoveInstances }) => (
  <>
    {showRemoveInstances && (
      <Button data-testid='qt-remove-instances' variant='ghost' onClick={state.onRetractInstances}>
        {`Remove Instances (${String(state.retractInstances.instanceCount)})`}
      </Button>
    )}
    <Button data-testid='editor-duplicate' variant='secondary' onClick={state.onDuplicate}>
      Duplicate
    </Button>
  </>
)

/** Props for the active-tab body switcher. */
interface TabContentProps {
  tab: TabId
  state: QuestlineEditorState
}

/** Renders the body for the active tab id. */
const TabContent: FC<TabContentProps> = ({ tab, state }) => {
  const { entity, errors, catalogs, pickers } = state
  const patch = entity.patch
  switch (tab) {
    case 'general':
      return (
        <GeneralTab
          value={entity.value}
          errors={errors}
          tagsDictionary={catalogs.tagsDictionary.data}
          onChange={patch}
        />
      )
    case 'placements':
      return (
        <PlacementsTab
          template={entity.value}
          errors={errors}
          catalogs={catalogs}
          onChange={(next) => entity.setValue(() => next)}
        />
      )
    case 'quests':
      return (
        <QuestsTab
          template={entity.value}
          errors={errors}
          catalogs={catalogs}
          pickerConfig={pickers.quest}
          removeDialog={state.removeQuestDialog}
          removeTargetDialog={state.removeTargetDialog}
          onChange={(next) => entity.setValue(() => next)}
        />
      )
    case 'milestones':
      return (
        <MilestonesTab
          template={entity.value}
          errors={errors}
          pickerConfig={pickers.milestone}
          removeDialog={state.removeMilestoneDialog}
          onChange={(next) => entity.setValue(() => next)}
        />
      )
    case 'timers':
      return <TimersTab value={entity.value} errors={errors} onChange={patch} />
    case 'availability':
      return <AvailabilityTab value={entity.value} errors={errors} onChange={patch} />
    case 'detail-view':
      return <DetailViewTab value={entity.value} errors={errors} catalogs={catalogs} onChange={patch} />
  }
}
