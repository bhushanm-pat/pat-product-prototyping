import { type FC } from 'react'
import { Checkbox, Field, FieldGrid, Input, NullableInputField, Select } from '@/backoffice/retool/shared/ui'
import { emptyStringToNull } from '@/backoffice/retool/shared/list'
import { isOneOf } from '@/backoffice/retool/shared/retool'
import {
  PREFERENCE_TYPES,
  PREFERENCE_TYPE_LABELS,
  type JackpotPreference,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'
import type { PreferenceErrors } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/JackpotPreferenceEditor.module.css'

const TESTID = 'jackpot-preference'

/** Props for the JackpotPreference editor's General tab. */
interface Props {
  value: JackpotPreference
  errors: PreferenceErrors
  isEdit: boolean
  onChange: (patch: Partial<JackpotPreference>) => void
}

/** General tab — all proto/wire fields except enabled/tags/suppliers. */
export const GeneralTab: FC<Props> = ({ value, errors, isEdit, onChange }) => (
  <div className={styles.tabPanelStack}>
    <FieldGrid data-testid={`${TESTID}-identity-grid`}>
      <IdentityFields value={value} errors={errors} isEdit={isEdit} onChange={onChange} />
    </FieldGrid>
    <div className={styles.fieldCluster} data-testid={`${TESTID}-numeric-cluster`}>
      <NumericFields value={value} errors={errors} onChange={onChange} />
    </div>
    <div className={styles.fieldCluster} data-testid={`${TESTID}-meta-cluster`}>
      <MetaFields value={value} onChange={onChange} />
    </div>
  </div>
)

/** id (edit-only readonly) + currency (always readonly) + type + title + name + rank. */
const IdentityFields: FC<Props> = ({ value, errors, isEdit, onChange }) => (
  <>
    {isEdit && value.id !== null && (
      <Field label='ID' data-testid={`${TESTID}-id`}>
        <Input value={String(value.id)} disabled readOnly data-testid={`${TESTID}-id-input`} />
      </Field>
    )}
    <Field label='Currency' error={emptyStringToNull(errors.currency)} data-testid={`${TESTID}-currency`}>
      <Input value={value.currency} disabled readOnly data-testid={`${TESTID}-currency-input`} />
    </Field>
    <Field label='Type' error={emptyStringToNull(errors.type)} data-testid={`${TESTID}-type`}>
      <Select
        value={value.type ?? ''}
        onChange={(e) => {
          const nextType = e.target.value
          if (nextType.length === 0) {
            onChange({ type: null })
            return
          }
          if (isOneOf(nextType, PREFERENCE_TYPES)) onChange({ type: nextType })
        }}
        options={PREFERENCE_TYPES.map((k) => ({
          value: k,
          label: PREFERENCE_TYPE_LABELS[k],
        }))}
        placeholder='Select an option'
        data-testid={`${TESTID}-type-select`}
      />
    </Field>
    <NullableInputField
      label='Title'
      value={value.title}
      onChange={(title) => onChange({ title })}
      placeholder='Enter value'
      data-testid={`${TESTID}-title`}
    />
    <NullableInputField
      label='Name'
      value={value.name}
      onChange={(name) => onChange({ name })}
      placeholder='Enter value'
      data-testid={`${TESTID}-name`}
    />
    <Field label='Rank' error={emptyStringToNull(errors.rank)} data-testid={`${TESTID}-rank`}>
      <Input
        type='number'
        value={value.rank === null ? '' : String(value.rank)}
        onChange={(e) =>
          onChange({
            rank: e.target.value.length === 0 ? null : Number(e.target.value),
          })
        }
        placeholder='Display ordering'
        data-testid={`${TESTID}-rank-input`}
      />
    </Field>
  </>
)

/** chance + min/max contribution + min/max multiplier numerics. */
const NumericFields: FC<Omit<Props, 'isEdit'>> = (props) => (
  <>
    <ChanceField {...props} />
    <ContributionFields {...props} />
    <MultiplierFields {...props} />
  </>
)

/** Standalone chance field — own component to keep NumericFields short. */
const ChanceField: FC<Omit<Props, 'isEdit'>> = ({ value, errors, onChange }) => (
  <NullableInputField
    label='Chance'
    error={emptyStringToNull(errors.chance)}
    hint='Total Win Probability for the Jackpot (0.0 to 1.0, 7 decimal places).'
    slug={`${TESTID}-chance`}
    value={value.chance}
    onChange={(chance) => onChange({ chance })}
    placeholder='0.0001'
    data-testid={`${TESTID}-chance`}
  />
)

/** Min + Max contribution fields. */
const ContributionFields: FC<Omit<Props, 'isEdit'>> = ({ value, errors, onChange }) => (
  <>
    <NullableInputField
      label='Min Contribution'
      error={emptyStringToNull(errors.minContribution)}
      value={value.minContribution}
      onChange={(minContribution) => onChange({ minContribution })}
      placeholder='(none)'
      data-testid={`${TESTID}-min-contribution`}
    />
    <NullableInputField
      label='Max Contribution'
      error={emptyStringToNull(errors.maxContribution)}
      value={value.maxContribution}
      onChange={(maxContribution) => onChange({ maxContribution })}
      placeholder='(none)'
      data-testid={`${TESTID}-max-contribution`}
    />
  </>
)

/** Min + Max multiplier fields. */
const MultiplierFields: FC<Omit<Props, 'isEdit'>> = ({ value, errors, onChange }) => (
  <>
    <NullableInputField
      label='Min Multiplier'
      error={emptyStringToNull(errors.minMultiplier)}
      value={value.minMultiplier}
      onChange={(minMultiplier) => onChange({ minMultiplier })}
      placeholder='(none)'
      data-testid={`${TESTID}-min-multiplier`}
    />
    <NullableInputField
      label='Max Multiplier'
      error={emptyStringToNull(errors.maxMultiplier)}
      value={value.maxMultiplier}
      onChange={(maxMultiplier) => onChange({ maxMultiplier })}
      placeholder='(none)'
      data-testid={`${TESTID}-max-multiplier`}
    />
  </>
)

/** game preview tag + promotion url + opt-in checkbox. */
const MetaFields: FC<{
  value: JackpotPreference
  onChange: (patch: Partial<JackpotPreference>) => void
}> = ({ value, onChange }) => (
  <>
    <NullableInputField
      label='Game Preview Tag'
      hint='Games tagged with this string appear in the Main Widget and "Start Playing" modal.'
      value={value.gamePreviewTag}
      onChange={(gamePreviewTag) => onChange({ gamePreviewTag })}
      placeholder='(none)'
      data-testid={`${TESTID}-game-preview-tag`}
    />
    <NullableInputField
      label='Promotion URL'
      value={value.promotionUrl}
      onChange={(promotionUrl) => onChange({ promotionUrl })}
      placeholder='https://…'
      data-testid={`${TESTID}-promotion-url`}
    />
    <Field label='Opt-in Required' data-testid={`${TESTID}-optional`}>
      <Checkbox
        checked={value.optional}
        onChange={(e) => onChange({ optional: e.target.checked })}
        label='Players must opt in to participate.'
        data-testid={`${TESTID}-optional-input`}
      />
    </Field>
  </>
)
