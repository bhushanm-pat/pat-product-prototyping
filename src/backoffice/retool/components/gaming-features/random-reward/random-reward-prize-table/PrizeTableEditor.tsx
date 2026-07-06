import { CounterHint, Field, Input, TagEditor } from '@/backoffice/retool/shared/ui'
import { EditorChrome, EditorSection, textFieldSubtitle } from '@/backoffice/retool/shared/editor'
import { Retool } from '@tryretool/custom-component-support'
import { type FC, useMemo } from 'react'
import {
  buildChecklistIssues,
  checklistHeading,
  itemHasError,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/validation/issues'
import {
  probabilitySumThousandths,
  PROBABILITY_TOTAL_THOUSANDTHS,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/helpers'
import { PrizeItemsSection } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/sections/PrizeItemsCard'
import {
  type PrizeItem,
  type PrizeTable,
  type SavePrizeTablePayload,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/model/types'
import {
  useEditorState,
  type EditorState,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/bridge/useEditorState'
import { type PrizeTableErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-table/validation/validation'

const ENTITY_LABEL = 'prize table'
const CREATE_LABEL = 'Create prize table'
const NAME_MAX = 256
const NAME_COUNTER_WARN = 216

/** Derived prize-item checklist data reused by visibility, heading, and rows. */
interface PrizeTableChecklistState {
  items: readonly PrizeItem[]
  itemsWithErrors: readonly PrizeItem[]
  itemsSum: number
  itemsSumOk: boolean
}

/**
 * PrizeTableEditor — reference implementation of the 2026 editor chrome.
 * Wraps the editor body in `<EditorChrome>` (the canonical title/header/
 * footer/dialog composition) and supplies only the body sections + per-
 * editor copy. No bespoke title/save-label helpers; everything comes from
 * `@/backoffice/retool/shared/editor`.
 *
 * Contract: docs/reports/editor-state-contract.md.
 * Schema parity: docs/reports/random-reward-prize-table-schema.md.
 */
export const PrizeTableEditor: FC = () => {
  Retool.useComponentSettings({ defaultWidth: 18, defaultHeight: 80 })
  const state = useEditorState()
  const checklistState = useMemo(
    () => buildPrizeTableChecklistState(state.entity.value.prizeItems, state.errors),
    [state.entity.value.prizeItems, state.errors],
  )
  const showChecklist = computeShowChecklist(state.entity, checklistState, state.errors)
  const issues = useMemo(
    () => buildPrizeTableChecklistIssues(checklistState, state.errors),
    [checklistState, state.errors],
  )
  return (
    <EditorChrome
      state={state}
      testId='prize-table-editor'
      entityLabel={ENTITY_LABEL}
      createLabel={CREATE_LABEL}
      loadingLabel='Loading prize table…'
      notFoundLabel='No prize table with that code.'
      subtitleOf={textFieldSubtitle('name')}
      cancelVariant='secondary'
      hints={{
        newMode: 'Name the table and fill at least three items',
        dirtyNew: 'Save to create the prize table',
        dirtyEdit: 'Unsaved changes · save to publish',
      }}
      checklist={{
        show: showChecklist,
        issues,
        heading: prizeTableChecklistHeading(checklistState),
        testId: 'prize-table-checklist',
      }}
      extraDialogs={state.regenDialog.dialog}
    >
      <EditorBody state={state} />
    </EditorChrome>
  )
}

/** Whether the pre-save checklist banner should render. Mirrors the
 *  prior bespoke helper so a saved-clean record never shows the banner,
 *  but a re-edited (or freshly-loaded edit) record does. */
function computeShowChecklist(
  entity: EditorState['entity'],
  checklistState: PrizeTableChecklistState,
  errors: PrizeTableErrors,
): boolean {
  const showChecklist = entity.dirty || entity.isEdit
  if (!showChecklist) return false
  return (
    hasMessage(errors.name) ||
    hasMessage(errors.list) ||
    checklistState.itemsWithErrors.length > 0 ||
    !checklistState.itemsSumOk
  )
}

/** True when a top-level prize-table message is present. */
function hasMessage(message: string | undefined): boolean {
  return message !== undefined && message.length > 0
}

/** Derive checklist data from prize items once per render. */
function buildPrizeTableChecklistState(
  items: readonly PrizeItem[],
  errors: PrizeTableErrors,
): PrizeTableChecklistState {
  const itemsSumThousandths = probabilitySumThousandths(items)
  const itemsWithErrors = items.filter((_, i) => itemHasError(errors.perItem.get(i)))
  return {
    items,
    itemsWithErrors,
    itemsSum: itemsSumThousandths / 1000,
    itemsSumOk: itemsSumThousandths === PROBABILITY_TOTAL_THOUSANDTHS,
  }
}

/** Build the prize-table checklist issues in the order the user will see them. */
function buildPrizeTableChecklistIssues(
  checklistState: PrizeTableChecklistState,
  errors: PrizeTableErrors,
): ReturnType<typeof buildChecklistIssues> {
  return buildChecklistIssues(
    checklistState.items,
    errors,
    checklistState.itemsWithErrors,
    checklistState.itemsSum,
    checklistState.itemsSumOk,
  )
}

/** Compute the bespoke checklist heading copy (covers item-error vs sum-mismatch). */
function prizeTableChecklistHeading(checklistState: PrizeTableChecklistState): string {
  return checklistHeading(checklistState.itemsWithErrors.length, checklistState.itemsSumOk)
}

/** Props for the inner editor body (general + prize-items sections). */
interface EditorBodyProps {
  state: EditorState
}

/** Renders the prize-table editor body — general fields + items list. */
const EditorBody: FC<EditorBodyProps> = ({ state }) => (
  <>
    <GeneralSection
      name={state.entity.value.name}
      tags={state.entity.value.tags}
      tagSuggestions={state.inputs.tagSuggestions}
      errors={state.errors}
      onChange={state.entity.patch}
    />
    <PrizeItemsSection
      items={state.entity.value.prizeItems}
      errors={state.errors}
      pickerConfig={state.pickerConfig}
      onItemsChange={state.onItemsChange}
      askRegen={state.regenDialog.ask}
    />
  </>
)

/** Props for the prize-table general (name + tags) section. */
interface GeneralSectionProps {
  name: string
  tags: readonly string[]
  tagSuggestions: readonly string[]
  errors: PrizeTableErrors
  onChange: (patch: Partial<PrizeTable>) => void
}

/** Lowercase, replace whitespace with hyphens, strip anything outside
 *  `a-z 0-9 _ -`. Returns the normalized tag, or empty string to reject it.
 *  Mirrors the auto-format logic the production prize-table form runs on
 *  every tag change. */
function normalizeTag(draft: string): string {
  return draft
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
}

/** Renders the prize-table general section (name + tags fields). */
const GeneralSection: FC<GeneralSectionProps> = ({ name, tags, tagSuggestions, errors, onChange }) => (
  <EditorSection data-testid='editor-section-general' title='General' flushTop>
    <Field
      label='Name'
      error={errors.name}
      slug='prize-table-name'
      hint={
        <CounterHint
          length={name.length}
          max={NAME_MAX}
          warnAt={NAME_COUNTER_WARN}
          helper='Internal name'
          data-testid='prize-table-name-counter'
        />
      }
    >
      <Input
        data-testid='prize-table-name'
        value={name}
        placeholder='e.g. Bonanza Wheel'
        error={errors.name}
        maxLength={NAME_MAX + 10}
        onChange={(e) => onChange({ name: e.target.value })}
      />
    </Field>
    <Field
      label='Tags'
      slug='prize-table-tags'
      hint='Letters, numbers, underscore and hyphen only. Spaces become hyphens.'
    >
      <TagEditor
        data-testid='prize-table-tags'
        value={tags}
        suggestions={tagSuggestions}
        onChange={(next) => onChange({ tags: next })}
        normalize={normalizeTag}
        placeholder='Type a tag and press Enter…'
      />
    </Field>
  </EditorSection>
)

// Re-exports for tests
export type { SavePrizeTablePayload }
