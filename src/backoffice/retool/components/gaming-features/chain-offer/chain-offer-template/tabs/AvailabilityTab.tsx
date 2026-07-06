import { Checkbox, DateTimeInput, Field, FieldGrid, Input, PresetChips } from '@/backoffice/retool/shared/ui'
import { EditorSection } from '@/backoffice/retool/shared/editor'
import type { FC } from 'react'
import type { ChainOfferTemplate } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import type { ChainOfferTemplateErrors } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/validation/validation'
import {
  MAX_EXPIRATION_HOURS,
  MIN_EXPIRATION_HOURS,
  ONE_HOUR_MS,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'

// Note: the Terms URL field lives on the General tab (alongside the tagline)
// rather than here, so legal copy stays adjacent to the player-facing
// strings instead of buried under expiration knobs.

/** Props for the Availability tab. */
export interface AvailabilityTabProps {
  value: ChainOfferTemplate
  errors: ChainOfferTemplateErrors
  onChange: (patch: Partial<ChainOfferTemplate>) => void
}

/** Preset buckets for the expires-after-hours field. */
const EXPIRATION_PRESETS = [
  { value: 24, label: '24 h' },
  { value: 72, label: '3 days' },
  { value: 168, label: '7 days' },
  { value: 336, label: '14 days' },
  { value: 720, label: '30 days' },
  { value: 2160, label: '90 days' },
] as const

/**
 * Availability tab — isTimeLimited toggle with progressive disclosure of
 * the date range, plus expires-after-hours.
 */
export const AvailabilityTab: FC<AvailabilityTabProps> = ({ value, errors, onChange }) => {
  const hours = coerceExpirationHours(value.expirationDurationMs)
  const activePreset = EXPIRATION_PRESETS.find((p) => p.value === hours)?.value ?? null
  const onPresetPick = (next: number): void => onChange({ expirationDurationMs: next * ONE_HOUR_MS })
  return (
    <EditorSection
      flushTop
      title='Availability'
      subtitle='Control when the offer is visible and how long a player has to finish it.'
      data-testid='editor-section-availability'
    >
      <Checkbox
        data-testid='chain-is-time-limited'
        label='Time-limited — hide before From / after To'
        checked={value.isTimeLimited}
        onChange={(e) =>
          onChange({
            isTimeLimited: e.target.checked,
            availableFrom: e.target.checked ? value.availableFrom : null,
            availableTo: e.target.checked ? value.availableTo : null,
          })
        }
      />
      {value.isTimeLimited && <DateRangeFields value={value} errors={errors} onChange={onChange} />}
      <FieldGrid>
        <Field
          label='Expires after (hours)'
          error={errors.expirationDurationMs}
          slug='chain-expires-hours'
          hint='How long an individual chain instance stays open once a player starts it.'
        >
          <Input
            data-testid='chain-expires-hours'
            type='number'
            min={MIN_EXPIRATION_HOURS}
            max={MAX_EXPIRATION_HOURS}
            step={MIN_EXPIRATION_HOURS}
            value={String(hours)}
            error={errors.expirationDurationMs}
            onChange={(e) => {
              const parsed = Number(e.target.value)
              const hoursInput = clampExpirationHours(parsed)
              onChange({
                expirationDurationMs: Math.round(hoursInput * ONE_HOUR_MS),
              })
            }}
          />
          <PresetChips<number>
            data-testid='chain-expires-presets'
            options={EXPIRATION_PRESETS}
            value={activePreset}
            onChange={onPresetPick}
            label='Quick pick'
          />
        </Field>
      </FieldGrid>
    </EditorSection>
  )
}

/** Format persisted ms as the two-decimal NumberInput value prod uses. */
function coerceExpirationHours(ms: number): number {
  if (!Number.isFinite(ms)) return MIN_EXPIRATION_HOURS
  return clampExpirationHours(Number((ms / ONE_HOUR_MS).toFixed(2)))
}

/** Clamp free-typed hours to prod Retool NumberInput bounds. */
function clampExpirationHours(hours: number): number {
  if (!Number.isFinite(hours)) return MIN_EXPIRATION_HOURS
  return Math.min(MAX_EXPIRATION_HOURS, Math.max(MIN_EXPIRATION_HOURS, hours))
}

/** Renders the From/To date pair shown when isTimeLimited is on. */
const DateRangeFields: FC<AvailabilityTabProps> = ({ value, errors, onChange }) => (
  <FieldGrid>
    <Field label='Available from (UTC)' error={errors.availableFrom}>
      <DateTimeInput
        data-testid='chain-available-from'
        value={value.availableFrom}
        error={errors.availableFrom}
        onChange={(next) => onChange({ availableFrom: next })}
      />
    </Field>
    <Field label='Available to (UTC)' error={errors.availableTo}>
      <DateTimeInput
        data-testid='chain-available-to'
        value={value.availableTo}
        error={errors.availableTo}
        onChange={(next) => onChange({ availableTo: next })}
      />
    </Field>
  </FieldGrid>
)
