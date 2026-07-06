import type { FC } from 'react'
import { Checkbox, DateTimeInput, Field, Input, PresetChips } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { PresetChip } from '@/backoffice/retool/shared/ui'
import styles from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/RandomRewardTemplateEditor.module.css'
import {
  hoursToMs,
  msToHours,
  parseOptionalPositiveInt,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/helpers'
import type { RandomRewardTemplate } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import type { TemplateErrors } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/validation/validation'

const HOUR_PRESETS: readonly PresetChip<number>[] = [
  { value: 1, label: '1h' },
  { value: 24, label: '24h' },
  { value: 48, label: '48h' },
  { value: 168, label: '7d' },
  { value: 720, label: '30d' },
]

/** Props for the Availability tab. */
export interface AvailabilityTabProps {
  value: RandomRewardTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<RandomRewardTemplate>) => void
}

/**
 * Availability tab — time-limit window, per-user limits, expiration, and
 * Terms URL. Mirrors prod `RandomRewardsTemplatesEditFormAvailability`.
 */
export const AvailabilityTab: FC<AvailabilityTabProps> = ({ value, errors, onChange }) => (
  <EditorSection
    flushTop
    title='Availability'
    subtitle='When the campaign is live, how often each user can redeem, and how long each reward lasts.'
    data-testid='rrt-tabpanel-availability'
  >
    <div className={styles.tabPanelStack}>
      <div className={styles.timeLimitedRow}>
        <Checkbox
          data-testid='rrt-time-limited'
          label='Time-limited campaign'
          checked={value.timeLimited}
          onChange={(e) => {
            const next = e.target.checked
            onChange(next ? { timeLimited: true } : { timeLimited: false, availableFrom: null, availableTo: null })
          }}
        />
        <span className={styles.timeLimitedHint}>
          {value.timeLimited ? 'Campaign runs only inside the window below.' : 'Off — runs until explicitly disabled.'}
        </span>
      </div>
      {value.timeLimited && <WindowFields value={value} errors={errors} onChange={onChange} />}
      <LimitFields value={value} errors={errors} onChange={onChange} />
      <TermsField value={value} errors={errors} onChange={onChange} />
    </div>
  </EditorSection>
)

/** Props for the availability-window date-time field group. */
interface WindowFieldsProps {
  value: RandomRewardTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<RandomRewardTemplate>) => void
}

/** Renders the availableFrom / availableTo UTC date-time inputs. */
const WindowFields: FC<WindowFieldsProps> = ({ value, errors, onChange }) => (
  <div className={styles.fieldGrid3} data-testid='rrt-window'>
    <Field
      label='Available from (UTC)'
      error={errors.availableFrom}
      slug='available-from'
      hint='The campaign goes live at this timestamp.'
    >
      <DateTimeInput
        data-testid='rrt-available-from'
        value={value.availableFrom}
        error={errors.availableFrom}
        onChange={(next) => onChange({ availableFrom: next })}
      />
    </Field>
    <Field
      label='Available to (UTC)'
      error={errors.availableTo}
      slug='available-to'
      hint='The campaign stops being eligible at this timestamp.'
    >
      <DateTimeInput
        data-testid='rrt-available-to'
        value={value.availableTo}
        error={errors.availableTo}
        onChange={(next) => onChange({ availableTo: next })}
      />
    </Field>
  </div>
)

/** Props for the expiration + per-user limit field group. */
interface LimitFieldsProps {
  value: RandomRewardTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<RandomRewardTemplate>) => void
}

/** Renders expiresAfterHours + limitPerDay + limitTotal inputs. */
const LimitFields: FC<LimitFieldsProps> = ({ value, errors, onChange }) => {
  const hours = msToHours(value.expirationDurationMs)
  const activePreset = hours > 0 ? matchingPreset(hours) : null
  return (
    <div className={styles.fieldGrid3}>
      <Field
        label='Expires after (hours)'
        error={errors.expirationDurationMs}
        slug='expires-after-hours'
        hint={
          <span className={styles.expiresHintRow}>
            <span>How long each issued reward stays redeemable.</span>
            <PresetChips
              options={HOUR_PRESETS}
              value={activePreset}
              onChange={(h) => onChange({ expirationDurationMs: hoursToMs(h) })}
              data-testid='rrt-expires-presets'
            />
          </span>
        }
      >
        <Input
          data-testid='rrt-expires-after-hours'
          type='number'
          min={0.01}
          step={0.01}
          value={hours > 0 ? String(hours) : ''}
          error={errors.expirationDurationMs}
          onChange={(e) => {
            const n = Number(e.target.value)
            onChange({
              expirationDurationMs: hoursToMs(Number.isFinite(n) ? n : 0),
            })
          }}
        />
      </Field>
      <Field
        label='Per-user daily limit'
        error={errors.limitPerDay}
        slug='limit-per-day'
        hint='Max redemptions per user per day. Blank = unlimited.'
      >
        <Input
          data-testid='rrt-limit-per-day'
          type='number'
          min={0}
          value={value.limitPerDay === null ? '' : String(value.limitPerDay)}
          placeholder='unlimited'
          error={errors.limitPerDay}
          onChange={(e) => onChange({ limitPerDay: parseOptionalPositiveInt(e.target.value) })}
        />
      </Field>
      <Field
        label='Per-user total limit'
        error={errors.limitTotal}
        slug='limit-total'
        hint='Max lifetime redemptions per user. Blank = unlimited.'
      >
        <Input
          data-testid='rrt-limit-total'
          type='number'
          min={0}
          value={value.limitTotal === null ? '' : String(value.limitTotal)}
          placeholder='unlimited'
          error={errors.limitTotal}
          onChange={(e) => onChange({ limitTotal: parseOptionalPositiveInt(e.target.value) })}
        />
      </Field>
    </div>
  )
}

/** Props for the optional terms-URL field. */
interface TermsFieldProps {
  value: RandomRewardTemplate
  errors: TemplateErrors
  onChange: (patch: Partial<RandomRewardTemplate>) => void
}

/** Renders the optional Terms URL input in prod's Availability tab. */
const TermsField: FC<TermsFieldProps> = ({ value, errors, onChange }) => (
  <div className={styles.fieldGrid3}>
    <Field
      label='Terms URL'
      error={errors.termUrl}
      slug='term-url'
      translation={{
        translationKey: 'template.termsUrl',
        sourceValue: value.termUrl ?? '',
        isUrl: true,
      }}
      hint='Optional. Shown on the reward details surface as a legal-terms link.'
    >
      <Input
        data-testid='rrt-term-url'
        type='url'
        value={value.termUrl ?? ''}
        placeholder='https://cdn.example.com/terms'
        error={errors.termUrl}
        onChange={(e) => onChange({ termUrl: e.target.value })}
      />
    </Field>
  </div>
)

/** Return the preset hour value matching `hours`, or null if none. */
function matchingPreset(hours: number): number | null {
  for (const p of HOUR_PRESETS) if (p.value === hours) return p.value
  return null
}
