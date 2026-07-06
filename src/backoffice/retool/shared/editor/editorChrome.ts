import type { LoadStatus } from '@/backoffice/retool/shared/retool'

/** High-level editor form status shared by editor footer chrome. */
export type EditorStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'invalid'

/**
 * Flags used to derive an `EditorStatus`. The five editor states
 * each editor passes through (idle → dirty → saving → saved/invalid) are
 * derivable from these four booleans — keeping the rule here means all
 * editors agree on what "saving" or "invalid" looks like.
 */
export interface EditorStatusFlags {
  dirty: boolean
  isValid: boolean
  isSaving: boolean
  hasSaveError: boolean
}

/**
 * Map editor-level flags to an action-bar status chip. Priority order:
 * `saving` beats `invalid` beats `dirty` beats `idle`. A save error flips
 * the user back into a `dirty` feel (they can retry).
 */
export function computeEditorBarStatus(flags: EditorStatusFlags): EditorStatus {
  if (flags.isSaving) return 'saving'
  if (!flags.isValid) return 'invalid'
  if (flags.dirty) return 'dirty'
  if (flags.hasSaveError) return 'dirty'
  return 'idle'
}

/** Input to `editorStatusHint`. */
export interface EditorStatusHintInput {
  status: EditorStatus
  isEdit: boolean
  hasSaveError: boolean
  /** Count of outstanding validation issues. When > 0 on the invalid branch,
   *  the hint is rewritten to "N item(s) with errors · resolve before saving". */
  issueCount?: number
  /** Copy shown in the idle+new branch (e.g. "Add a name to get started."). */
  newModeHint?: string
  /** Copy shown in the dirty+new branch. Defaults: "Save to create." */
  dirtyNewHint?: string
  /** Copy shown in the dirty+edit branch. Defaults: "Save to publish your changes." */
  dirtyEditHint?: string
  /** Copy shown in the idle+edit branch. Defaults: "No unsaved changes." */
  idleEditHint?: string
  /** Copy shown in the invalid branch. Defaults: "Resolve the items below before saving." */
  invalidHint?: string
}

/**
 * One-line helper copy rendered under the action-bar status chip. Keeps
 * long-form guidance out of the editor body (where it would compete with
 * field hints) while still orienting the user about what the Save button
 * will do.
 */
export function editorStatusHint(input: EditorStatusHintInput): string | undefined {
  const {
    status,
    isEdit,
    hasSaveError,
    issueCount,
    newModeHint,
    dirtyNewHint = 'Save to create.',
    dirtyEditHint = 'Save to publish your changes.',
    idleEditHint = 'No unsaved changes.',
    invalidHint = 'Resolve the items below before saving.',
  } = input
  if (hasSaveError) return 'Last save failed — review the banner above.'
  if (status === 'saving') return 'Writing to the server…'
  if (status === 'dirty') return isEdit ? dirtyEditHint : dirtyNewHint
  if (status === 'invalid') {
    if (issueCount !== undefined && issueCount > 0) {
      const plural = issueCount === 1 ? '' : 's'
      return `${String(issueCount)} item${plural} with error${plural} · resolve before saving`
    }
    return invalidHint
  }
  if (status === 'idle') {
    if (isEdit) return idleEditHint
    return newModeHint
  }
  return undefined
}

/** Input to `saveDisabledReason`. */
export interface SaveDisabledReasonInput {
  isSaving: boolean
  isValid: boolean
  dirty: boolean
  issueCount: number
}

/**
 * Human-readable tooltip for the primary Save button. Answers the
 * question "why can't I click this?" so the user doesn't have to guess.
 */
export function saveDisabledReason(input: SaveDisabledReasonInput): string {
  if (input.isSaving) return 'Saving in progress'
  if (!input.isValid) {
    if (input.issueCount > 0) {
      return `Fix ${String(input.issueCount)} item(s) first`
    }
    return 'Fix validation errors first'
  }
  if (!input.dirty) return 'No unsaved changes'
  return 'Save changes'
}

/**
 * Input flags for an account-panel `EditorFooter` status. Account panels
 * are read-mostly (no isDirty/isValid surface like full editors), so the
 * status reduces to fetch + error.
 */
export interface AccountPanelStatusFlags {
  errorMessage: string
  isFetching: boolean
}

/**
 * Map account-panel fetch + error to an action-bar status. Used by every
 * AccountXyzPanel — keeps the priority `error → fetching → idle`
 * consistent across the panel set.
 */
export function accountPanelStatus(flags: AccountPanelStatusFlags): EditorStatus {
  if (flags.errorMessage.length > 0) return 'invalid'
  if (flags.isFetching) return 'saving'
  return 'idle'
}

/**
 * Canonical statusHint for an account panel — `Account 123 <label>` when
 * an account is selected, else `No account selected`. Replaces the
 * boilerplate that 10+ account panels declared independently.
 */
export function accountStatusHint(accountId: number, featureLabel: string): string {
  if (accountId > 0) {
    return `Account ${String(accountId)} ${featureLabel}`
  }
  return 'No account selected'
}

/** Input to `editorTitle`. */
export interface EditorTitleInput {
  status: LoadStatus<unknown>
  /** Human label for the entity ("prize table", "reward template"). Used to
   *  compose the four states. */
  entityLabel: string
  isEdit: boolean
}

/**
 * Canonical page title across the five load states. Replaces the per-editor
 * `statusTitle` functions every editor used to hand-roll.
 *
 *  loading   → "Loading {label}…"
 *  error     → "{Capitalized label}"
 *  not-found → "{Capitalized label} — not found"
 *  new       → "New {label}"
 *  loaded    → "Edit {label}"
 */
export function editorTitle(input: EditorTitleInput): string {
  const { status, entityLabel, isEdit } = input
  if (status.kind === 'loading') return `Loading ${entityLabel}…`
  const capitalized = entityLabel.charAt(0).toUpperCase() + entityLabel.slice(1)
  if (status.kind === 'error') return capitalized
  if (status.kind === 'not-found') return `${capitalized} — not found`
  return isEdit ? `Edit ${entityLabel}` : `New ${entityLabel}`
}

/** Input to `editorSaveLabel`. */
export interface EditorSaveLabelInput {
  isEdit: boolean
  isSaving: boolean
  /** Label shown when creating, e.g. "Create prize table", "Create variant". */
  createLabel: string
  /** Label shown when saving an existing record. Defaults to "Save changes". */
  editLabel?: string
}

/**
 * Save-button label across the three save sub-states. Replaces the per-editor
 * `saveButtonLabel` helpers each editor used to duplicate.
 */
export function editorSaveLabel(input: EditorSaveLabelInput): string {
  if (input.isSaving) return 'Saving…'
  return input.isEdit ? (input.editLabel ?? 'Save changes') : input.createLabel
}
