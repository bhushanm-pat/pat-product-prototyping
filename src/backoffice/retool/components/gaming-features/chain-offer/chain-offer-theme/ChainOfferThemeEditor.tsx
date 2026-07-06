/**
 * ChainOfferThemeEditor — admin form that creates or edits a figma-map
 * theme for the Chain Offer feature. Three tabs: Basic & JSON, Global
 * Images, and Offers (per-offer image set). Mirrors the prod admin API
 * `SaveChainOfferThemePayload` shape byte-for-byte.
 *
 * Composes the canonical 2026 chrome via `<EditorChrome>` (surface +
 * header + load shell + save-error banner + dialog slot + footer +
 * checklist) wrapping `Tabs` + the `JsonPreview` payload card.
 * ConfirmDialogs cover leave-dirty, regenerate-offers, and delete-offer
 * flows.
 */

import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { JsonPreview, Tabs, type TabDefinition } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { useMemo, type FC } from 'react'
import {
  useEditorState,
  type EditorState,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/bridge/useEditorState'
import { buildSavePayload } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/helpers'
import {
  type ChainOfferTheme,
  type ThemeTab,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'
import { BasicTab } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/tabs/BasicTab'
import { GlobalImagesTab } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/tabs/GlobalImagesTab'
import { OffersTab } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/tabs/OffersTab'
import {
  buildThemeIssues,
  countTabErrors,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/validation/issues'

const ENTITY_LABEL = 'chain offer theme'
const CREATE_LABEL = 'Create theme'

/** Top-level editor component. */
export const ChainOfferThemeEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 20, defaultHeight: 80 })
  const state = useEditorState()
  const offerKeyAt = useMemo(
    () =>
      (index: number): string =>
        state.entity.value.offers[index]?.code ?? `offer${String(index + 1)}`,
    [state.entity.value.offers],
  )
  // Show validation errors immediately in edit mode (before any user edit)
  // so a user re-saving an existing record can't silently re-publish a
  // record that's already invalid against current rules.
  const showErrors = state.entity.dirty || state.entity.isEdit
  const issues = useMemo(() => buildThemeIssues(state.errors, offerKeyAt), [state.errors, offerKeyAt])
  const counts = useMemo(() => countTabErrors(state.errors), [state.errors])
  return (
    <EditorChrome
      state={state}
      testId='chain-offer-theme-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading chain offer theme…'
      notFoundLabel='No chain offer theme with that code.'
      subtitleOf={textFieldSubtitle('name')}
      code={state.entity.value.code}
      hints={{
        newMode: 'Name the theme, paste the positions JSON, and generate offers to get started.',
        dirtyNew: 'Save to create this chain offer theme.',
      }}
      checklist={{
        show: showErrors,
        issues,
        testId: 'coth-checklist',
      }}
      extraDialogs={
        <>
          {state.regenerateDialog.dialog}
          {state.deleteOfferDialog.dialog}
        </>
      }
    >
      <Tabs
        data-testid='theme-tab'
        tabs={buildTabDefs(state.entity.value, counts)}
        value={state.tab}
        onChange={state.setTab}
      />
      <ActiveTab state={state} />
      <JsonPreview data-testid='theme-json-preview' payload={buildSavePayload(state.entity.value)} />
    </EditorChrome>
  )
}

/** Props for the active-tab dispatcher inside the theme editor. */
interface ActiveTabProps {
  state: EditorState
}

/** Renders the body for whichever theme tab is currently selected. */
const ActiveTab: FC<ActiveTabProps> = ({ state }) => {
  if (state.tab === 'basic') {
    return (
      <BasicTab
        value={state.entity.value}
        errors={state.errors}
        onChange={state.entity.patch}
        onGenerate={state.generator.generate}
        generatorMessage={state.generator.message}
      />
    )
  }
  if (state.tab === 'global') {
    return <GlobalImagesTab value={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
  }
  return <OffersTab value={state.entity.value} errors={state.errors} onChange={state.entity.patch} />
}

/** Build the Tabs definitions with badge counts and error markers. */
function buildTabDefs(value: ChainOfferTheme, counts: Readonly<Record<ThemeTab, number>>): TabDefinition<ThemeTab>[] {
  return [
    { id: 'basic', label: 'Basic & JSON', hasError: counts.basic > 0 },
    { id: 'global', label: 'Global Images', hasError: counts.global > 0 },
    {
      id: 'offers',
      label: 'Offers',
      badgeCount: value.offers.length,
      hasError: counts.offers > 0,
    },
  ]
}
