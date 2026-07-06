/**
 * AvailabilityTab — a single "time-limited" checkbox that reveals the
 * availability window UTC fields when active. Toggling off clears the dates
 * server-side via `normalizeTemplate` (defence-in-depth; UI clears too).
 */

import { Checkbox, DateTimeInput, Field, FieldGrid } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { FC } from 'react'
import type { QuestlineTemplate } from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/questline/questline-template/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/questline/questline-template/QuestlineTemplateEditor.module.css'

/** Props for `AvailabilityTab`. */
export interface AvailabilityTabProps {
  value: QuestlineTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<QuestlineTemplate>) => void
}

/** Availability window. */
export const AvailabilityTab: FC<AvailabilityTabProps> = ({ value, errors, onChange }) => (
  <EditorSection
    flushTop
    title='Availability'
    subtitle='When the questline is visible to players. Leave untoggled to run until manually disabled.'
    data-testid='editor-section-availability'
  >
    <div className={styles.flagRow}>
      <Checkbox
        data-testid='avail-time-limited'
        label='Time-limited'
        checked={value.timeLimited}
        onChange={(e) => {
          const next = e.target.checked
          onChange(next ? { timeLimited: true } : { timeLimited: false, availableFrom: null, availableTo: null })
        }}
      />
      <span className={styles.flagHint}>
        {value.timeLimited
          ? 'Active inside the window below. All times UTC.'
          : 'Active indefinitely until toggled off in admin.'}
      </span>
    </div>
    {value.timeLimited && <AvailabilityWindow {...{ value, errors, onChange }} />}
  </EditorSection>
)

/** Renders the availableFrom / availableTo UTC date pickers. */
const AvailabilityWindow: FC<AvailabilityTabProps> = ({ value, errors, onChange }) => (
  <FieldGrid>
    <Field label='Available from (UTC)' error={errors.availableFrom} slug='available-from'>
      <DateTimeInput
        data-testid='avail-from'
        value={value.availableFrom}
        error={errors.availableFrom}
        onChange={(next) => onChange({ availableFrom: next })}
      />
    </Field>
    <Field label='Available to (UTC)' error={errors.availableTo} slug='available-to'>
      <DateTimeInput
        data-testid='avail-to'
        value={value.availableTo}
        error={errors.availableTo}
        onChange={(next) => onChange({ availableTo: next })}
      />
    </Field>
  </FieldGrid>
)
