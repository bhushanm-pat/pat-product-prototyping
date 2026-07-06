import type { LoadStatus, RetoolCopyBridge } from '@/backoffice/retool/shared/retool'
import type { BannerChecklistItem, ValidationIssue } from '@/backoffice/retool/shared/ui'
import type { ButtonVariant } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { type ReactNode, useMemo } from 'react'
import { loadedCode, renderChecklistBanner } from '@/backoffice/retool/shared/editor/checklist'
import {
  computeEditorBarStatus,
  editorSaveLabel,
  editorStatusHint,
  editorTitle,
  type EditorStatus,
} from '@/backoffice/retool/shared/editor/editorChrome'
import { validationIssuesToChecklist } from '@/backoffice/retool/shared/editor/fieldIssues'
import { EditorFooter } from '@/backoffice/retool/shared/editor/EditorFooter/EditorFooter'
import { EditorFooterActions } from '@/backoffice/retool/shared/editor/EditorFooterActions/EditorFooterActions'
import { EditorHeaderChips } from '@/backoffice/retool/shared/editor/EditorHeaderChips/EditorHeaderChips'
import { EditorShell } from '@/backoffice/retool/shared/editor/EditorShell/EditorShell'
import { useChecklistJump } from '@/backoffice/retool/shared/editor/useChecklistJump'

/**
 * The minimum subset of an editor's reducer state that the chrome reads.
 * Every editor's `useEditorState()` already returns these fields; promoting
 * the structural type here lets the chrome stay generic over the loaded
 * record `T` without each editor restating the contract by hand.
 *
 * Mirrors the de-facto "state contract" documented at
 * `docs/reports/editor-state-contract.md`.
 */
export interface EditorChromeStateContract<T> {
  status: LoadStatus<T>
  entity: {
    value: T
    dirty: boolean
    isValid: boolean
    isEdit: boolean
    /** Available to editors that intentionally clear dirty state before
     *  navigation; default chrome cancel routes through the dirty guard. */
    resetDirty: () => void
  }
  save: { isSaving: boolean; lastError: string | null }
  shell: {
    back: (opts?: { force?: boolean }) => void
    save: () => void
    cancel: (opts?: { force?: boolean }) => void
  }
  copyBridge?: RetoolCopyBridge
  leaveDialog: { dialog: ReactNode }
  /** Optional explicit cancel — when omitted, the chrome routes through
   *  `shell.cancel()` so the shared leave-dirty guard owns confirmation. */
  onCancel?: () => void
  onRetryLoad: () => void
}

/** Per-state status hint copy. Each key maps onto the equivalent
 *  `editorStatusHint` field; only set the ones that should diverge from
 *  the framework defaults. */
export interface EditorChromeHints {
  newMode?: string
  dirtyNew?: string
  dirtyEdit?: string
  idleEdit?: string
  invalid?: string
}

/** Footer pre-save checklist contract. The chrome owns the
 *  `useChecklistJump` hook + render so editors don't reassemble the
 *  five-step boilerplate. */
export interface EditorChromeChecklist {
  /** Preferred issue source. Chrome projects issues to clickable banner rows. */
  issues?: readonly ValidationIssue[]
  /** Prebuilt rows for bespoke checklist copy or non-validation rows. */
  items?: readonly BannerChecklistItem[]
  /** Escape hatch for legacy/bespoke rows; receives chrome-owned jump. */
  build?: (jump: (testid: string) => void) => readonly BannerChecklistItem[]
  /** Stable testid for the rendered Banner — typically `<editor>-checklist`. */
  testId: string
  /** Optional banner heading override; defaults to the framework copy. */
  heading?: ReactNode
  /** When false, the chrome hides the checklist while the editor is savable.
   *  Invalid save state still surfaces concrete issues so Save never disables
   *  without showing the user what to fix. */
  show?: boolean
}

/**
 * Props for the canonical 2026 editor chrome. Replaces the ~120-line
 * `EditorShell + EditorFooter + EditorFooterActions + EditorHeaderChips +
 * useChecklistJump + useMemo(checklist)` block every editor reassembled
 * by hand.
 *
 * Slot model:
 *   - `children`           — the editor body (sections / tabs / cards).
 *   - `headerExtras`       — non-action chips appended after the chip row.
 *   - `extraDialogs`       — additional ConfirmDialog instances.
 *   - `extraActions`       — secondary footer buttons (Duplicate, Remove…).
 *   - `introHelp`          — text rendered above the body in edit mode only.
 *
 * Override hooks (use sparingly — every override is a divergence from the
 * default contract):
 *   - `saveValid`          — replaces `state.entity.isValid` for the
 *                            footer save gate AND the bar status. Use when
 *                            an external lock (assigned-to-instance,
 *                            locked branch, …) blocks save independently of
 *                            field validation.
 *   - `onSave`             — replaces `state.shell.save`. Use when the
 *                            editor pre-flights the save through a wrapper
 *                            (e.g. LoyaltySystemEditor).
 *   - `isEdit`             — replaces `state.entity.isEdit`. Use when the
 *                            "edit" branch is keyed off `value.code` rather
 *                            than the loaded payload (e.g. QuestlineTemplate's
 *                            duplicate flow flips into create-mode locally).
 *   - `code`               — replaces `loadedCode(state.status)` for the
 *                            CodePill. Use when the code lives on
 *                            `entity.value` rather than the loaded record.
 *   - `subtitleOf`         — selector for the muted tail under the title;
 *                            defaults to undefined.
 */
export interface EditorChromeProps<T> {
  state: EditorChromeStateContract<T>
  /** Root testid for the editor surface (e.g. "reward-template-editor"). */
  testId: string
  entityLabel: string
  createLabel: string
  loadingLabel?: string
  notFoundLabel?: string

  /** Map the loaded value to the muted tail under the title. */
  subtitleOf?: (value: T) => string | undefined
  /** Override how to compute the loaded code shown by EditorHeaderChips.
   *  Pass `null` to suppress the CodePill entirely (e.g. theme editors that
   *  hide codes from end users). */
  code?: string | null
  /** Override the edit-mode flag. Defaults to `state.entity.isEdit`. */
  isEdit?: boolean
  /** Optional cancel-button label override. */
  cancelLabel?: string
  /** Optional cancel-button visual weight. Defaults to "ghost". */
  cancelVariant?: ButtonVariant
  /** Optional secondary footer buttons rendered before Cancel + Save. */
  extraActions?: ReactNode
  /** Extra non-action header content rendered after the canonical chip row.
   *  Buttons and destructive actions belong in `extraActions` so every
   *  editor presents footer actions consistently. */
  headerExtras?: ReactNode
  /** Optional dialogs rendered alongside `state.leaveDialog.dialog`. */
  extraDialogs?: ReactNode
  /** Optional intro Text rendered above the body when isEdit is true. */
  introHelp?: ReactNode

  hints?: EditorChromeHints

  /** Footer-only validation override (e.g. branch lock). */
  saveValid?: boolean
  /** Override the save handler (e.g. LoyaltySystemEditor's wrapped save). */
  onSave?: () => void

  /** Footer pre-save checklist; chrome owns `useChecklistJump`, useMemo, render. */
  checklist?: EditorChromeChecklist
  /** Override the issue count if it differs from `checklist.build(...).length`
   *  (e.g. tab error counts vs. collapsed checklist rows). */
  issueCount?: number

  children: ReactNode
}

/**
 * Canonical 2026 editor chrome.
 *
 * Composes the EditorShell + footer + status + chips + dialogs every
 * editor reassembled by hand into a single primitive. Editors pass copy,
 * a typed state contract, and a slot for the body; everything else is
 * derived. See {@link EditorChromeProps} for the slot model and the
 * narrow set of explicit overrides.
 */
export const EditorChrome = <T,>(props: EditorChromeProps<T>): ReactNode => {
  const resolved = resolveChromeProps(props)
  const { node: checklistNode, count: checklistCount } = useResolvedChecklist(props.checklist, !resolved.isValid)
  const issueCount = resolveIssueCount({
    provided: props.issueCount,
    checklistCount,
    forceChecklist: !resolved.isValid,
  })
  const barStatus = computeEditorBarStatus({
    dirty: props.state.entity.dirty,
    isValid: resolved.isValid,
    isSaving: props.state.save.isSaving,
    hasSaveError: props.state.save.lastError !== null,
  })
  return (
    <EditorShell
      data-testid={props.testId}
      title={editorTitle({
        status: props.state.status,
        entityLabel: props.entityLabel,
        isEdit: resolved.isEdit,
      })}
      subtitle={resolved.subtitle}
      onBack={props.state.shell.back}
      headerRight={
        <ChromeHeaderRight
          state={props.state}
          isEdit={resolved.isEdit}
          code={resolved.code}
          headerExtras={props.headerExtras}
        />
      }
      status={props.state.status}
      onRetry={props.state.onRetryLoad}
      loadingLabel={props.loadingLabel}
      notFoundLabel={props.notFoundLabel}
      saveError={props.state.save.lastError}
      dialogs={
        <>
          {props.state.leaveDialog.dialog}
          {props.extraDialogs}
        </>
      }
    >
      {resolved.isEdit && props.introHelp !== undefined && props.introHelp}
      {props.children}
      <ChromeFooter
        props={props}
        resolved={resolved}
        barStatus={barStatus}
        issueCount={issueCount}
        checklist={checklistNode}
      />
    </EditorShell>
  )
}

/** Per-render values derived once from {@link EditorChromeProps} +
 *  {@link EditorChromeStateContract} and reused across the chrome. */
interface ResolvedChromeProps {
  isEdit: boolean
  isValid: boolean
  handleSave: () => void
  handleCancel: () => void
  code: string | null
  subtitle: string | undefined
}

/** Apply overrides + selectors to derive the per-render values the chrome
 *  needs in multiple places. Pure transformation — no hooks. */
function resolveChromeProps<T>(props: EditorChromeProps<T>): ResolvedChromeProps {
  const { state, code, isEdit, saveValid, onSave, subtitleOf } = props
  return {
    isEdit: isEdit ?? state.entity.isEdit,
    isValid: saveValid ?? state.entity.isValid,
    handleSave: onSave ?? state.shell.save,
    handleCancel: state.onCancel ?? defaultCancel(state),
    code: code !== undefined ? code : loadedCodeFromContract(state),
    subtitle: computeSubtitle(subtitleOf, state.entity.value),
  }
}

/** Build the default cancel handler. Cancel from a dirty form must surface
 *  the leave-dirty confirm dialog so users never silently discard unsaved
 *  edits — `shell.cancel()` (no force) routes through `useRetoolShell`'s
 *  `isDirty` guard. The shell's `confirm` callback is the editor's own
 *  `useConfirmDialog.ask`, so the in-app modal renders and the user must
 *  click confirm before navigation. Editors that need different cancel
 *  semantics (async cleanup, side-channels) pass an explicit
 *  `state.onCancel`. */
function defaultCancel<T>(state: EditorChromeStateContract<T>): () => void {
  return (): void => {
    state.shell.cancel()
  }
}

/** Header right slot — chips + optional editor-specific extras. */
const ChromeHeaderRight = <T,>(props: {
  state: EditorChromeStateContract<T>
  isEdit: boolean
  code: string | null
  headerExtras: ReactNode | undefined
}): ReactNode => (
  <>
    <EditorHeaderChips
      isEdit={props.isEdit}
      dirty={props.state.entity.dirty}
      code={props.code}
      copyBridge={props.state.copyBridge}
    />
    {props.headerExtras}
  </>
)

/** Footer composition — status hint, checklist, action row. Split out to
 *  keep the parent EditorChrome render under the per-function line cap. */
const ChromeFooter = <T,>(input: {
  props: EditorChromeProps<T>
  resolved: ResolvedChromeProps
  barStatus: EditorStatus
  issueCount: number
  checklist: ReactNode
}): ReactNode => {
  const { props, resolved, barStatus, issueCount, checklist } = input
  return (
    <EditorFooter
      data-testid='editor-footer'
      status={barStatus}
      statusHint={editorStatusHint({
        status: barStatus,
        isEdit: resolved.isEdit,
        hasSaveError: props.state.save.lastError !== null,
        issueCount,
        newModeHint: props.hints?.newMode,
        dirtyNewHint: props.hints?.dirtyNew,
        dirtyEditHint: props.hints?.dirtyEdit,
        idleEditHint: props.hints?.idleEdit,
        invalidHint: props.hints?.invalid,
      })}
      checklist={checklist}
      right={
        <EditorFooterActions
          isSaving={props.state.save.isSaving}
          isValid={resolved.isValid}
          dirty={props.state.entity.dirty}
          issueCount={issueCount}
          saveLabel={editorSaveLabel({
            isEdit: resolved.isEdit,
            isSaving: props.state.save.isSaving,
            createLabel: props.createLabel,
          })}
          cancelLabel={props.cancelLabel}
          cancelVariant={props.cancelVariant}
          extraActions={props.extraActions}
          onCancel={resolved.handleCancel}
          onSave={resolved.handleSave}
        />
      }
    />
  )
}

/** Default `code` resolution — uses `loadedCode(status)` when the status is
 *  loaded with a `code` field. The narrow type-cast keeps callers free of
 *  the `T extends { code?: string | null }` constraint. */
function loadedCodeFromContract<T>(state: EditorChromeStateContract<T>): string | null {
  const status = state.status as LoadStatus<{ code?: string | null }>
  return loadedCode(status)
}

/** Apply `subtitleOf` if provided; surface non-empty result, otherwise
 *  return undefined. */
function computeSubtitle<T>(selector: ((value: T) => string | undefined) | undefined, value: T): string | undefined {
  if (selector === undefined) return undefined
  const subtitle = selector(value)
  if (subtitle === undefined || subtitle.length === 0) return undefined
  return subtitle
}

/** Output of `useResolvedChecklist` — the rendered banner node and the count
 *  of items that drove it (for the issue count downstream of the chrome). */
interface ChecklistRender {
  node: ReactNode
  count: number
}

/** Prefer an explicit issue count except when it is stale zero from a
 *  dirty/edit visibility gate and the invalid-state checklist found rows. */
function resolveIssueCount(input: {
  provided: number | undefined
  checklistCount: number
  forceChecklist: boolean
}): number {
  const { provided, checklistCount, forceChecklist } = input
  if (provided === undefined) return checklistCount
  if (forceChecklist && provided === 0 && checklistCount > 0) {
    return checklistCount
  }
  return provided
}

/** Resolve the editor footer checklist slot to a rendered banner node and a
 *  count of underlying items. Memoises on stable checklist fields instead of
 *  the wrapper object so inline `{ checklist: { ... } }` props don't force
 *  redundant row projection. */
function useResolvedChecklist(checklist: EditorChromeChecklist | undefined, forceShow: boolean): ChecklistRender {
  // useChecklistJump must be called unconditionally (rules-of-hooks).
  const jump = useChecklistJump()
  const hasChecklist = checklist !== undefined
  const show = checklist?.show
  const issues = checklist?.issues
  const items = checklist?.items
  const build = checklist?.build
  const heading = checklist?.heading
  const testId = checklist?.testId
  return useMemo<ChecklistRender>(() => {
    if (!hasChecklist) {
      return { node: undefined, count: 0 }
    }
    if (show === false && !forceShow) {
      return { node: undefined, count: 0 }
    }
    const resolvedItems = resolveChecklistItems({
      issues,
      items,
      build,
      jump,
    })
    return {
      node: renderChecklistBanner({
        items: resolvedItems,
        heading,
        'data-testid': testId,
      }),
      count: resolvedItems.length,
    }
  }, [build, forceShow, hasChecklist, heading, issues, items, jump, show, testId])
}

/** Derive checklist rows from the cheapest available source. */
function resolveChecklistItems(input: {
  issues: readonly ValidationIssue[] | undefined
  items: readonly BannerChecklistItem[] | undefined
  build: ((jump: (testid: string) => void) => readonly BannerChecklistItem[]) | undefined
  jump: (testid: string) => void
}): readonly BannerChecklistItem[] {
  if (input.items !== undefined) return input.items
  if (input.issues !== undefined) {
    return validationIssuesToChecklist(input.issues, input.jump)
  }
  if (input.build !== undefined) return input.build(input.jump)
  return []
}
