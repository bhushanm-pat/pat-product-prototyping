/**
 * LoyaltySystemEditor — admin form for creating/editing a loyalty program.
 * Mirrors the prod `SaveLoyaltySystemRequest` DTO byte-for-byte.
 *
 * Composes the canonical 2026 chrome via `<EditorChrome>` (surface +
 * header + load shell + save-error banner + dialog slot + footer +
 * checklist) wrapping `Tabs` + the active tab body. ConfirmDialogs cover
 * leave-dirty, level-type-change, deactivate-locked, and import-replace
 * flows. Save is routed through the editor's wrapped `onSave` (a
 * pre-flight before the shell event) via `EditorChrome`'s `onSave`
 * override.
 */

import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { Tabs } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { useMemo, useState, type FC } from 'react'
import { EncouragementsTab } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/tabs/EncouragementsTab'
import { EventsTab } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/tabs/EventsTab'
import { GeneralTab } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/tabs/GeneralTab'
import { LevelsTab } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/tabs/LevelsTab'
import { PlacementsTab } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/tabs/PlacementsTab'
import { buildLoyaltyIssues } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/validation/issues'
import { buildLoyaltyTabs } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/tabs/loyaltyTabs'
import type { LoyaltyTabId } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/tabs/tabs'
import type { LoyaltyEditorState } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/bridge/useEditorState'
import { useEditorState } from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-system/bridge/useEditorState'

const ENTITY_LABEL = 'loyalty system'
const CREATE_LABEL = 'Create system'

/** Top-level editor component. */
export const LoyaltySystemEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 20, defaultHeight: 80 })
  const [activeTab, setActiveTab] = useState<LoyaltyTabId>('general')
  const state = useEditorState()
  // Show validation errors immediately in edit mode (before any user edit)
  // so a user re-saving an existing record can't silently re-publish a
  // record that's already invalid against current rules.
  const showErrors = state.entity.dirty || state.entity.isEdit
  const issues = useMemo(() => buildLoyaltyIssues(state.errors), [state.errors])
  const tabDefs = useMemo(() => buildLoyaltyTabs(state.entity.value, state.errors), [state.entity.value, state.errors])
  return (
    <EditorChrome
      state={state}
      testId='loyalty-system-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading loyalty system…'
      notFoundLabel='No loyalty system with that code.'
      subtitleOf={textFieldSubtitle('name')}
      onSave={state.onSave}
      hints={{
        newMode: 'Name the program, pick a level type and XP variant, then add tiers and events to publish.',
        dirtyNew: 'Save to create this loyalty system.',
        dirtyEdit: 'Save to publish your changes.',
      }}
      checklist={{
        show: showErrors,
        issues,
        testId: 'ls-checklist',
      }}
      extraDialogs={
        <>
          {state.typeChangeDialog.dialog}
          {state.deactivateDialog.dialog}
          {state.importReplaceDialog.dialog}
        </>
      }
    >
      <Tabs<LoyaltyTabId> data-testid='loyalty-tab' tabs={tabDefs} value={activeTab} onChange={setActiveTab} />
      <TabContent tab={activeTab} state={state} />
    </EditorChrome>
  )
}

/** Props for the active-tab content router inside the loyalty editor. */
interface TabContentProps {
  tab: LoyaltyTabId
  state: LoyaltyEditorState
}

/** Renders the body for the currently selected loyalty editor tab. */
const TabContent: FC<TabContentProps> = ({ tab, state }) => {
  const { entity, errors, inputs, flags, onTypeChange, importReplaceDialog } = state
  const patch = entity.patch
  if (tab === 'general') {
    return (
      <GeneralTab
        system={entity.value}
        errors={errors}
        xpVariants={inputs.xpVariants}
        tagsDictionary={inputs.tagsDictionary.data}
        taggingEnabled={flags.taggingEnabled}
        timeBoxedEnabled={flags.timeBoxedEnabled}
        isEdit={entity.isEdit}
        onChange={patch}
        onTypeChange={onTypeChange}
      />
    )
  }
  if (tab === 'placements') {
    return (
      <PlacementsTab
        placements={entity.value.placements}
        errors={errors.placements}
        placementTemplates={inputs.placementTemplates.data}
        onChange={(placements) => patch({ placements })}
      />
    )
  }
  if (tab === 'levels') {
    return (
      <LevelsTab
        levels={entity.value.levels}
        errors={errors.levels}
        levelType={entity.value.type}
        locked={entity.value.locked}
        flags={flags}
        importReplaceDialog={importReplaceDialog}
        onChange={(levels) => patch({ levels })}
      />
    )
  }
  if (tab === 'events') {
    return (
      <EventsTab
        events={entity.value.events}
        errors={errors.events}
        rtps={entity.value.loyaltySystemRtps}
        rtpErrors={errors.rtps}
        onRtpsChange={(loyaltySystemRtps) => patch({ loyaltySystemRtps })}
        gameSuppliers={inputs.gameSuppliers.data}
        gameTypes={inputs.gameTypes.data}
        gamePicker={inputs.gamePicker}
        contestJoinEnabled={flags.contestJoinEnabled}
        onChange={(events) => patch({ events })}
      />
    )
  }
  return (
    <EncouragementsTab
      system={entity.value}
      encouragementsErrors={errors.encouragements}
      topErrors={errors}
      onPatch={patch}
    />
  )
}
