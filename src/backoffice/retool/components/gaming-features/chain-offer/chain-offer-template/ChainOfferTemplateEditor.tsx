/**
 * ChainOfferTemplateEditor — admin form for the multi-step Chain Offer
 * feature. Users progress through a map of items (FREE, PURCHASE, or
 * MULTIPLE_PURCHASE), each with its own rewards and optional image set.
 * Mirrors prod admin API `SaveChainOfferTemplate` byte-for-byte; see
 * docs/reports/chain-offer-template-schema.md.
 *
 * Composes the canonical 2026 chrome via `<EditorChrome>` (surface +
 * header + load shell + save-error banner + dialog slot + footer +
 * checklist) wrapping `Tabs` + the editable tab body. ConfirmDialogs
 * cover leave-dirty, remove-map-item, and delete-instances flows.
 */

import { EditorChrome, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { hasPresentMessageInFields } from '@/backoffice/retool/shared/validation'
import { Button, Tabs, type TabDefinition } from '@/backoffice/retool/shared/ui'
import { Retool } from '@tryretool/custom-component-support'
import { useMemo, useState, type FC } from 'react'
import {
  useEditorState,
  type ChainOfferEditorState,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/bridge/useEditorState'
import {
  appendItem,
  moveItem,
  patchItem,
  removeItem,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/helpers'
import type {
  ChainOfferItem,
  ChainOfferTemplate,
  Placement,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import { AvailabilityTab } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/tabs/AvailabilityTab'
import { GeneralTab } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/tabs/GeneralTab'
import { ImagesThemeTab } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/tabs/ImagesThemeTab'
import { MapItemsTab } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/tabs/MapItemsTab'
import { PlacementsTab } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/tabs/PlacementsTab'
import { buildChainOfferIssues } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/issues'
import {
  hasItemErrors,
  type ChainOfferTemplateErrors,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'

/** Identifier for the active top-level tab in the Chain Offer editor. */
export type ChainTab = 'general' | 'items' | 'placements' | 'images' | 'availability'

const ENTITY_LABEL = 'chain offer template'
const CREATE_LABEL = 'Create template'

/** Top-level editor component. */
export const ChainOfferTemplateEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 20, defaultHeight: 80 })
  const state = useEditorState()
  const [activeTab, setActiveTab] = useState<ChainTab>('general')
  // Show validation errors immediately in edit mode (before any user edit)
  // so a user re-saving an existing record can't silently re-publish a
  // record that's already invalid against current rules.
  const showErrors = state.entity.dirty || state.entity.isEdit
  const issues = useMemo(() => buildChainOfferIssues(state.errors), [state.errors])
  const showDeleteInstances = state.entity.isEdit && state.deleteInstances.instanceCount > 0
  return (
    <EditorChrome
      state={state}
      testId='chain-offer-template-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading chain offer template…'
      notFoundLabel='No chain offer template with that id.'
      subtitleOf={textFieldSubtitle('name')}
      code={state.entity.value.code}
      extraActions={
        showDeleteInstances ? (
          <Button data-testid='chain-delete-instances' variant='ghost' onClick={state.onDeleteInstances}>
            {`Remove Instances (${String(state.deleteInstances.instanceCount)})`}
          </Button>
        ) : undefined
      }
      hints={{
        newMode: 'Give it a name, add map items and placements, then save to publish.',
        dirtyNew: 'Save to create this chain offer template.',
      }}
      checklist={{
        show: showErrors,
        issues,
        testId: 'cot-checklist',
      }}
      extraDialogs={
        <>
          {state.removeItemDialog.dialog}
          {state.deleteInstancesDialog.dialog}
        </>
      }
    >
      <Tabs
        data-testid='chain-tab'
        tabs={buildTabDefs(state.entity.value, state.errors)}
        value={activeTab}
        onChange={setActiveTab}
      />
      <ActiveTab tab={activeTab} state={state} onPatch={state.entity.patch} />
    </EditorChrome>
  )
}

/** Props for the active-tab dispatcher inside the editor. */
interface ActiveTabProps {
  tab: ChainTab
  state: ChainOfferEditorState
  onPatch: (patch: Partial<ChainOfferTemplate>) => void
}

/** Renders the body for whichever tab is currently selected. */
const ActiveTab: FC<ActiveTabProps> = ({ tab, state, onPatch }) => {
  const { entity, errors, catalogs } = state
  if (tab === 'general') {
    return (
      <GeneralTab value={entity.value} errors={errors} tagSuggestions={catalogs.tagSuggestions} onChange={onPatch} />
    )
  }
  if (tab === 'items') {
    return (
      <MapItemsTab
        items={entity.value.items}
        errors={errors}
        pickers={{
          offerPicker: catalogs.offerPicker,
          pickerConfig: state.pickerConfig,
        }}
        removeDialog={state.removeItemDialog}
        mapType={entity.value.mapType}
        mapTypes={catalogs.mapTypes.data}
        onChange={(items) => onPatch({ items })}
        onAdd={() => onPatch({ items: appendItem(entity.value.items) })}
        onMove={(from, to) => onPatch({ items: moveItem(entity.value.items, from, to) })}
        onRemove={(i) => onPatch({ items: removeItem(entity.value.items, i) })}
        onPatch={(i, p) => onPatch({ items: patchItem(entity.value.items, i, p) })}
        onMapTypeChange={(mapType) => onPatch({ mapType })}
      />
    )
  }
  if (tab === 'placements') {
    return (
      <PlacementsTab
        placements={entity.value.placements}
        placementTypes={catalogs.placementTypes.data}
        placementThemes={catalogs.placementThemes.data}
        errors={errors}
        onChange={(placements: Placement[]) => onPatch({ placements })}
      />
    )
  }
  if (tab === 'images') {
    return (
      <ImagesThemeTab
        value={entity.value}
        errors={errors}
        mapTypes={catalogs.mapTypes.data}
        themePicker={catalogs.themePicker}
        onChange={onPatch}
      />
    )
  }
  return <AvailabilityTab value={entity.value} errors={errors} onChange={onPatch} />
}

/** Build the Tabs definitions including badge counts and error markers. */
function buildTabDefs(value: ChainOfferTemplate, errors: ChainOfferTemplateErrors): TabDefinition<ChainTab>[] {
  return [
    { id: 'general', label: 'General', hasError: hasGeneralError(errors) },
    {
      id: 'items',
      label: 'Map Items',
      badgeCount: value.items.length,
      hasError: errors.items !== undefined || errors.mapType !== undefined || hasAnyItemError(errors),
    },
    {
      id: 'placements',
      label: 'Placements',
      badgeCount: value.placements.length,
      hasError: errors.placements !== undefined || errors.placementErrors.size > 0,
    },
    {
      id: 'images',
      label: 'Images & Theme',
      hasError:
        errors.mapListItemBackgrounds !== undefined ||
        errors.arrowImgUrl !== undefined ||
        errors.figmaTheme !== undefined ||
        errors.dynamicFigmaThemeId !== undefined,
    },
    {
      id: 'availability',
      label: 'Availability',
      hasError:
        errors.availableFrom !== undefined ||
        errors.availableTo !== undefined ||
        errors.expirationDurationMs !== undefined,
    },
  ]
}

/** Returns true if any General-tab field has a validation error. */
function hasGeneralError(errors: ChainOfferTemplateErrors): boolean {
  const keys: (keyof ChainOfferTemplateErrors)[] = [
    'name',
    'displayName',
    'displayNameShort',
    'displayTagline',
    'displayDescription',
    'displayDescriptionShort',
    'iconSmall',
    'iconLarge',
    'iconInbox',
    'termUrl',
  ]
  return hasPresentMessageInFields(errors, keys)
}

/** Returns true if any map item carries a validation error. */
function hasAnyItemError(errors: ChainOfferTemplateErrors): boolean {
  for (const v of errors.itemErrors.values()) {
    if (hasItemErrors(v)) return true
  }
  return false
}

/** Re-exports so tests can import helpers from the same entry point. */
export type { ChainOfferItem, ChainOfferTemplate }
