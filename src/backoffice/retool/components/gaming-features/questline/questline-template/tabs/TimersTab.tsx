/**
 * TimersTab — three integer minute fields (start delay, complete window,
 * claim window). Mirrors prod's `@Min(1) @Max(MAX_MINUTES)` validators, and
 * adds `PresetChips` for common durations so admins can pick 1h/24h/7d without
 * doing mental minute-math.
 */

import { Field, FieldGrid, Input, PresetChips } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { PresetChip } from '@/backoffice/retool/shared/ui'
import type { FC } from 'react'
import type { QuestlineTemplate } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import {
  MAX_MINUTES,
  type TemplateErrors,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'

const MINUTE_PRESETS: readonly PresetChip<number>[] = [
  { value: 30, label: '30m' },
  { value: 60, label: '1h' },
  { value: 60 * 24, label: '1d' },
  { value: 60 * 24 * 7, label: '7d' },
]

/** Props for `TimersTab`. */
export interface TimersTabProps {
  value: QuestlineTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<QuestlineTemplate>) => void
}

/** Three integer minute fields. */
export const TimersTab: FC<TimersTabProps> = ({ value, errors, onChange }) => (
  <EditorSection
    flushTop
    title='Progress timers'
    subtitle={`All values are minutes. Hard max ${String(MAX_MINUTES)} minutes (~${String(
      Math.round(MAX_MINUTES / 60 / 24),
    )} days).`}
    data-testid='editor-section-timers'
  >
    <FieldGrid>
      <TimerField
        label='Minutes to start expire'
        testId='timer-minutes-to-start'
        helper="How long the user has to start the questline before it's auto-dropped."
        value={value.minutesToStart}
        error={errors.minutesToStart}
        onChange={(v) => onChange({ minutesToStart: v })}
      />
      <TimerField
        label='Minutes to finish expire'
        testId='timer-minutes-to-complete'
        helper='Total active duration once the user has started.'
        value={value.minutesToComplete}
        error={errors.minutesToComplete}
        onChange={(v) => onChange({ minutesToComplete: v })}
      />
      <TimerField
        label='Minutes to claim rewards'
        testId='timer-minutes-to-claim'
        helper='Grace period to claim rewards after completion.'
        value={value.minutesToClaimRewards}
        error={errors.minutesToClaimRewards}
        onChange={(v) => onChange({ minutesToClaimRewards: v })}
      />
    </FieldGrid>
  </EditorSection>
)

/** Props for one timer minute input with quick-pick presets. */
interface TimerFieldProps {
  label: string
  testId: string
  helper: string
  value: number | null
  error: string | undefined
  onChange: (next: number | null) => void
}

/** Renders a numeric minutes input with quick-pick preset chips. */
const TimerField: FC<TimerFieldProps> = ({ label, testId, helper, value, error, onChange }) => (
  <Field label={label} error={error} slug={testId} hint={helper}>
    <Input
      data-testid={testId}
      type='number'
      min={1}
      max={MAX_MINUTES}
      value={value === null ? '' : String(value)}
      onChange={(e) => onChange(e.target.value.length === 0 ? null : Number(e.target.value))}
    />
    <PresetChips<number>
      options={MINUTE_PRESETS}
      value={value}
      onChange={onChange}
      label='Quick pick'
      data-testid={`${testId}-presets`}
    />
  </Field>
)
