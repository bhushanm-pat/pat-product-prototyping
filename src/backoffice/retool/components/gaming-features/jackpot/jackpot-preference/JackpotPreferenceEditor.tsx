import { Retool } from '@tryretool/custom-component-support'
import { type FC, useMemo, useState } from 'react'
import { EditorChrome, EditorSection, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { buildErrorTabDefinitions, Button, Tabs } from '@/backoffice/retool/shared/ui'
import { GeneralTab } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/tabs/GeneralTab'
import {
  TAB_KEYS,
  TAB_LABELS,
  buildPreferenceIssues,
  countPreferenceTabErrors,
  type TabKey,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/validation/issues'
import { TagsSuppliersTab } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/tabs/TagsSuppliersTab'
import { TiersTab } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/tabs/TiersTab'
import {
  useEditorState,
  type EditorState,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/bridge/useEditorState'

const ENTITY_LABEL = 'jackpot preference'
const CREATE_LABEL = 'Create preference'
const TESTID_PREFIX = 'jackpot-preference-editor'

/**
 * JackpotPreferenceEditor — admin editor for one jackpot preference
 * (`jackpot.preferences` row). Mirrors the prod retool's
 * `JackpotPreferencesCreateForm` (create) + `JackpotPreferencesEditForm`
 * (edit) merged into a tabbed React editor. The cross-field `enabled`
 * guard + tags/suppliers multiselects + Tier list are part of this
 * surface; full single-tier add/edit lives in `JackpotTierEditor`
 * (separate screen).
 */
export const JackpotPreferenceEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 16, defaultHeight: 80 })
  const state = useEditorState()
  const [tab, setTab] = useState<TabKey>('general')
  const tabErrors = useMemo(() => countPreferenceTabErrors(state.errors), [state.errors])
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
  const issues = useMemo(() => buildPreferenceIssues(state.errors), [state.errors])
  return (
    <EditorChrome
      state={state}
      testId={TESTID_PREFIX}
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading jackpot preference…'
      notFoundLabel='No jackpot preference with that id.'
      subtitleOf={textFieldSubtitle('title')}
      checklist={{
        show: showErrors,
        issues,
        testId: `${TESTID_PREFIX}-checklist`,
      }}
      extraActions={
        state.entity.isEdit ? (
          <Button variant='secondary' onClick={state.onStartJackpot} data-testid={`${TESTID_PREFIX}-start`}>
            Start
          </Button>
        ) : undefined
      }
    >
      <Tabs data-testid={`${TESTID_PREFIX}-tab`} tabs={tabDefs} value={tab} onChange={setTab} />
      <EditorSection
        flushTop
        title={TAB_LABELS[tab]}
        subtitle={tabSubtitle(tab)}
        data-testid={`${TESTID_PREFIX}-tabpanel-${tab}`}
      >
        <TabBody tab={tab} state={state} />
      </EditorSection>
    </EditorChrome>
  )
}

/** Muted section copy shown under each preference tab heading. */
function tabSubtitle(tab: TabKey): string {
  if (tab === 'general') {
    return 'Identity, contribution bounds, player copy, and opt-in behavior.'
  }
  if (tab === 'tags-suppliers') {
    return 'Eligible game tags and suppliers for jackpot contributions.'
  }
  return 'Parent enabled guard, embedded tiers, and active chance totals.'
}

/** Props for the editor's active-tab body switch. */
interface TabBodyProps {
  tab: TabKey
  state: EditorState
}

/** Renders the General / Tags-Suppliers / Tiers tab body for the active tab. */
const TabBody: FC<TabBodyProps> = ({ tab, state }) => {
  const { entity, errors, inputs } = state
  if (tab === 'general') {
    return <GeneralTab value={entity.value} errors={errors} isEdit={entity.isEdit} onChange={entity.patch} />
  }
  if (tab === 'tags-suppliers') {
    return (
      <TagsSuppliersTab
        value={entity.value}
        tagsCatalog={inputs.tagsCatalog}
        suppliersCatalog={inputs.suppliersCatalog}
        onChange={entity.patch}
      />
    )
  }
  return (
    <TiersTab
      value={entity.value}
      errors={errors}
      tiers={inputs.tierRows}
      isEdit={entity.isEdit}
      isSavingChances={state.saveChances.isSaving}
      saveChancesError={state.saveChances.lastError}
      showInactiveTiers={state.showInactiveTiers}
      preferenceDisabledFromLastTierSave={inputs.preferenceDisabledFromLastTierSave}
      onChange={entity.patch}
      onAddTier={state.onAddTier}
      onEditTier={state.onEditTier}
      onSaveChances={state.onSaveChances}
      onShowInactiveTiersChange={state.onShowInactiveTiersChange}
    />
  )
}
