/**
 * Demo UI Module
 * Exports all Demo UI components.
 */

// Layout components
export { EditorLayout } from './components/layout/EditorLayout'
export { EditorTopBar } from './components/layout/EditorTopBar'
export { EditorLeftPanel } from './components/layout/EditorLeftPanel'
export { EditorRightPanel } from './components/layout/EditorRightPanel'
export { DemoUiStateMirror } from './components/diagnostics/DemoUiStateMirror'
export { useDemoUiStateSnapshot, type DemoUiStateSnapshot } from './components/diagnostics/useDemoUiStateSnapshot'

// Section components
export { Section } from './components/sections/Section'
export { DiagnosticsSection } from './components/sections/diagnostics/DiagnosticsSection'
export { RevealAnimationsSection } from './components/sections/RevealAnimationsSection'
export { RandomRewardAnimationSection } from './components/sections/RandomRewardAnimationSection'
export { WalletSection } from './components/sections/WalletSection'
export { LowOnCoinsSection } from './components/sections/LowOnCoinsSection'
export { FeaturesTab } from './components/sections/FeaturesTab'

// UI components
export { Button, type ButtonProps } from './components/ui/Button'
export { Banner } from './components/ui/feedback/Banner'
export { CopyableJsonBlock } from './components/ui/feedback/diagnostics/CopyableJsonBlock'
export { formatJsonBlockValue } from './components/ui/feedback/diagnostics/jsonBlockFormat'
export { CopyInput, type CopyInputProps } from './components/ui/forms/CopyInput'
export { ConfirmModal } from './components/ui/feedback/ConfirmModal'
export { ControlGroup } from './components/ui/forms/ControlGroup'
export { DropdownMenu, type DropdownMenuItem } from './components/ui/DropdownMenu'
export { ErrorBoundary } from './components/ui/feedback/ErrorBoundary'
export { ErrorDisplay } from './components/ui/feedback/ErrorDisplay'
export { ErrorPortal } from './components/ui/feedback/ErrorPortal'
export { Field, FieldGrid } from './components/ui/forms/Field'
export { RouterErrorFallback } from './components/ui/feedback/RouterErrorFallback'
export { Icon } from './components/ui/Icon'
export { IconButton, type IconButtonProps } from './components/ui/IconButton'
export { EmptyState } from './components/ui/feedback/EmptyState'
export { InlineEdit } from './components/ui/forms/InlineEdit'
export { Input } from './components/ui/forms/Input'
export { InputModal } from './components/ui/forms/InputModal'
export { LoadingSpinner } from './components/ui/feedback/LoadingSpinner'
export { Modal } from './components/ui/feedback/Modal'
export { NumberInput } from './components/ui/forms/NumberInput'
export { Select } from './components/ui/forms/Select'
export { Slider, type SliderProps } from './components/ui/forms/Slider'
export { Switch, type SwitchProps } from './components/ui/forms/Switch'
export { Tabs, type Tab } from './components/ui/feedback/Tabs'
export { ToggleGroup, type ToggleGroupProps, type ToggleOption } from './components/ui/forms/ToggleGroup'
export { Tooltip, type TooltipProps } from './components/ui/feedback/Tooltip'
export {
  ErrorListBanner,
  ValidationPanel,
  type ErrorListBannerProps,
  type ValidationIssue,
  type ValidationIssueAction,
  type ValidationIssueSeverity,
  type ValidationPanelProps,
} from './components/ui/feedback/diagnostics/ValidationPanel'

// Stores
export { useLayoutStore } from '@/stores/layoutStore'
export { useDemoUiDiagnosticsStore } from './stores/useDemoUiDiagnosticsStore'
export { useDropdownStore } from './stores/dropdownStore'
