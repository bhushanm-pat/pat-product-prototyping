import type { ThemeBranchKind } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/branch'
import { patchFigmaWheel } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/helpers'
import styles from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/RandomRewardThemeEditor.module.css'
import type { FigmaWheelInfo } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-theme/model/types'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import { Banner, EmptyState, JsonEditorField } from '@/backoffice/retool/shared/ui'
import type { FC } from 'react'

/** Props for the Configuration tab. */
export interface ConfigurationTabProps {
  branch: ThemeBranchKind
  figmaWheel: FigmaWheelInfo | null
  figmaWheelJsonError: string | null
  detailsJson: string
  detailsJsonError: string | null
  onFigmaWheelChange: (next: FigmaWheelInfo) => void
  onDetailsJsonChange: (next: string) => void
}

const JSON_PLACEHOLDER_FIGMA =
  '{\n  "frameSize": { ... },\n  "background": { ... },\n  "header": { ... },\n  "wheelBg": { ... },\n  "wheelTop1": { ... },\n  "wheelTop2": { ... },\n  "buttonSpin": { ... },\n  "pointer": { ... },\n  "rewards": [ ... ],\n  "center": { ... }\n}'

const JSON_PLACEHOLDER_DETAILS =
  '{\n  "images": { "hero": "https://cdn.example.com/hero.png" },\n  "colors": { "bg": "#112233" }\n}'

const FOOTER_LEFT_DEFAULT = 'UTF-8 · 2-space indent · tab = 2 spaces'

/**
 * Configuration tab — branches by the active configuration surface:
 *
 *  - `figma-wheel`: the Figma-exported wheel theme JSON textarea. Validated
 *                   for prod's required top-level keys (see
 *                   FIGMA_WHEEL_REQUIRED_FIELDS in validation.ts).
 *  - `details`:     a single textarea holding the mystery-chest JSON blob.
 *                   Parsed and embedded as jsonb at save time — matches the
 *                   prod save RPC (migration 0039).
 *  - `hidden`:      platform-reserved — banner.
 *  - `none`:        no mini-game picked yet — empty state.
 *
 * Both textareas use `<JsonEditorField>` which debounces commits to the
 * parent so validation and Retool form-state writes never run on every
 * keystroke, even for 20 kB payloads.
 */
export const ConfigurationTab: FC<ConfigurationTabProps> = (props) => {
  if (props.branch === 'hidden') return <HiddenBanner />
  if (props.branch === 'none') return <NoMiniGamePicked />
  if (props.branch === 'figma-wheel') {
    return props.figmaWheel === null ? (
      <NoMiniGamePicked />
    ) : (
      <FigmaWheelConfig
        wheel={props.figmaWheel}
        error={props.figmaWheelJsonError}
        onChange={props.onFigmaWheelChange}
      />
    )
  }
  return <DetailsConfig value={props.detailsJson} error={props.detailsJsonError} onChange={props.onDetailsJsonChange} />
}

/** Props for the Figma-wheel configuration sub-panel. */
interface FigmaWheelConfigProps {
  wheel: FigmaWheelInfo
  error: string | null
  onChange: (next: FigmaWheelInfo) => void
}

/** Renders the Figma-wheel theme JSON editor with schema preview. */
const FigmaWheelConfig: FC<FigmaWheelConfigProps> = ({ wheel, error, onChange }) => (
  <EditorSection
    flushTop
    title='Theme JSON'
    subtitle='Copy&paste the content of the positions.json file from the Figma-exported zip to this field.'
    data-testid='rrth-tabpanel-configuration'
  >
    <div className={styles.tabPanelStack}>
      <JsonEditorField
        slug='figma-wheel-theme-json'
        value={wheel.figmaWheelThemeJson}
        error={error}
        placeholder={JSON_PLACEHOLDER_FIGMA}
        rows={16}
        testId='figma-wheel-theme-json'
        footerLeft={FOOTER_LEFT_DEFAULT}
        footerRight='Quick check of JSON nodes (updates only on copy&paste).'
        schema={{
          emptyHint: 'Paste a Figma-exported wheel theme to see its schema.',
        }}
        onChange={(next) => onChange(patchFigmaWheel(wheel, { figmaWheelThemeJson: next }))}
      />
    </div>
  </EditorSection>
)

/** Props for the mystery-chest details-JSON configuration panel. */
interface DetailsConfigProps {
  value: string
  error: string | null
  onChange: (next: string) => void
}

/** Renders the details-JSON editor for mystery-chest themes. */
const DetailsConfig: FC<DetailsConfigProps> = ({ value, error, onChange }) => (
  <EditorSection
    flushTop
    title='Theme JSON'
    subtitle='Mystery-chest themes are a single JSON object. Paste the config you received from design; it saves verbatim to the details_json column.'
    data-testid='rrth-tabpanel-configuration'
  >
    <div className={styles.tabPanelStack}>
      <JsonEditorField
        slug='details-json'
        value={value}
        error={error}
        placeholder={JSON_PLACEHOLDER_DETAILS}
        rows={20}
        testId='details-json'
        footerLeft={FOOTER_LEFT_DEFAULT}
        footerRight='Saved verbatim to details_json.'
        schema={{
          emptyHint: 'Paste a mystery-chest theme JSON to see its schema.',
        }}
        onChange={onChange}
      />
    </div>
  </EditorSection>
)

/** Empty state shown before a mini-game type is selected. */
const NoMiniGamePicked: FC = () => (
  <EditorSection flushTop title='Theme JSON' data-testid='rrth-tabpanel-configuration'>
    <EmptyState data-testid='rrth-configuration-none'>
      Pick a mini-game type on the General tab to edit its configuration.
    </EmptyState>
  </EditorSection>
)

/** Banner shown when the picked mini-game type is platform-managed. */
const HiddenBanner: FC = () => (
  <EditorSection flushTop title='Theme JSON' data-testid='rrth-tabpanel-configuration'>
    <Banner data-testid='rrth-configuration-hidden' tone='info'>
      This mini-game is controlled by the platform team and cannot be configured here. Pick another mini-game type to
      design a theme.
    </Banner>
  </EditorSection>
)
