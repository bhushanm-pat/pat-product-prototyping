/**
 * Editor chrome — the 2026 `EditorShell` stack and its slots.
 *
 * Depends on `@/backoffice/retool/shared/retool` (`LoadStatus`, `RetoolCopyBridge`). If a
 * new piece of chrome does NOT touch Retool types, it belongs in
 * `@/backoffice/retool/shared/ui/composites`, not here.
 */
export { hasPresentMessages, isPresentMessage, loadedCode, renderChecklistBanner } from './checklist'
export type { RenderChecklistBannerInput } from './checklist'
export { useChecklistJump } from './useChecklistJump'
export {
  accountPanelStatus,
  accountStatusHint,
  computeEditorBarStatus,
  editorSaveLabel,
  editorStatusHint,
  editorTitle,
  saveDisabledReason,
} from './editorChrome'
export type {
  AccountPanelStatusFlags,
  EditorStatus,
  EditorStatusFlags,
  EditorSaveLabelInput,
  EditorStatusHintInput,
  EditorTitleInput,
  SaveDisabledReasonInput,
} from './editorChrome'
export {
  buildFieldIssues,
  buildRoutedFieldIssues,
  countFieldErrorsBySection,
  countRoutedFieldErrorsByGroup,
  validationIssuesToChecklist,
} from './fieldIssues'
export type { FieldIssueSpec, RoutedFieldIssueSpec } from './fieldIssues'
export { EditorChrome } from './EditorChrome/EditorChrome'
export type {
  EditorChromeChecklist,
  EditorChromeHints,
  EditorChromeProps,
  EditorChromeStateContract,
} from './EditorChrome/EditorChrome'
export { textFieldSubtitle } from './EditorChrome/textFieldSubtitle'
export { EditorErrorBoundary } from './EditorErrorBoundary/EditorErrorBoundary'
export type { EditorErrorBoundaryProps } from './EditorErrorBoundary/EditorErrorBoundary'
export { EditorFooter } from './EditorFooter/EditorFooter'
export type { EditorFooterProps } from './EditorFooter/EditorFooter'
export { EditorFooterActions } from './EditorFooterActions/EditorFooterActions'
export type { EditorFooterActionsProps } from './EditorFooterActions/EditorFooterActions'
export { EditorHeaderChips } from './EditorHeaderChips/EditorHeaderChips'
export type { EditorHeaderChipsProps } from './EditorHeaderChips/EditorHeaderChips'
export { EditorLoadingShell } from './EditorLoadingShell/EditorLoadingShell'
export type { EditorLoadingShellProps } from './EditorLoadingShell/EditorLoadingShell'
export { EditorSection } from './EditorSection/EditorSection'
export type { EditorSectionProps } from './EditorSection/EditorSection'
export { leadingIndex } from './MasterDetailSection/leadingIndex'
export { MasterDetailSection } from './MasterDetailSection/MasterDetailSection'
export type { MasterDetailSectionProps } from './MasterDetailSection/MasterDetailSection'
export { EditorShell } from './EditorShell/EditorShell'
export type { EditorShellProps } from './EditorShell/EditorShell'
export { EditorSurface } from './EditorSurface/EditorSurface'
export type { EditorSurfaceProps } from './EditorSurface/EditorSurface'
export { EmbeddedHeader } from './EmbeddedHeader/EmbeddedHeader'
export type { EmbeddedHeaderProps } from './EmbeddedHeader/EmbeddedHeader'
