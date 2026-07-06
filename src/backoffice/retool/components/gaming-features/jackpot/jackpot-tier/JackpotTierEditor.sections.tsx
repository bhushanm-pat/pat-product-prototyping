import { EditorSection } from '@/backoffice/retool/shared/editor'
import { isOneOf } from '@/backoffice/retool/shared/retool'
import { Checkbox, Field, FieldGrid, Input, NullableInputField, Select } from '@/backoffice/retool/shared/ui'
import type { FC } from 'react'
import {
  DISTRIBUTION_TYPES,
  MUST_DROP_UNITS,
  TIER_TYPES,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/model/types'
import type { EditorState } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-tier/bridge/useEditorState'
import {
  DISTRIBUTION_TYPE_OPTIONS,
  errorText,
  JACKPOT_TIER_TESTID_PREFIX,
  MUST_DROP_UNIT_OPTIONS,
  parseNullableNumberInput,
  parseRequiredNumberInput,
  TIER_TYPE_OPTIONS,
} from './JackpotTierEditor.model'
import styles from './JackpotTierEditor.module.css'

/** Body sections rendered inside the jackpot tier editor chrome. */
export const JackpotTierEditorBody: FC<{ state: EditorState }> = ({ state }) => (
  <>
    <EditorSection
      title='Identification'
      subtitle='Template code, ordering, player-facing title, and inactive flag.'
      flushTop
      data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-section-identification`}
    >
      <IdentificationFields state={state} />
    </EditorSection>
    <EditorSection
      title='Distribution'
      subtitle='Winner selection mode, max win amount, and community jackpot settings.'
      data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-section-distribution`}
    >
      <DistributionFields state={state} />
    </EditorSection>
    <EditorSection
      title='Must Drop'
      subtitle='Optional forced-drop window translated to the prod must-drop payload.'
      data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-section-must-drop`}
    >
      <MustDropFields state={state} />
    </EditorSection>
  </>
)

const IdRow: FC<{ state: EditorState }> = ({ state }) => {
  const { entity, errors } = state
  const value = entity.value
  return (
    <>
      {value.id !== null && (
        <Field label='ID' data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-id`}>
          <Input value={String(value.id)} disabled readOnly data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-id-input`} />
        </Field>
      )}
      {value.id !== null && (
        <Field label='Code' error={errorText(errors.code)} data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-code`}>
          <Input
            value={value.code}
            onChange={(event) => entity.patch({ code: event.target.value })}
            placeholder='Enter value'
            data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-code-input`}
          />
        </Field>
      )}
      <Field label='Rank' error={errorText(errors.rank)} data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-rank`}>
        <Input
          type='number'
          value={value.rank === null ? '' : String(value.rank)}
          onChange={(event) =>
            entity.patch({
              rank: parseNullableNumberInput(event.target.value),
            })
          }
          placeholder='Enter value'
          data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-rank-input`}
        />
      </Field>
    </>
  )
}

const DescriptorRow: FC<{ state: EditorState }> = ({ state }) => {
  const { entity, errors } = state
  const value = entity.value
  return (
    <>
      <NullableInputField
        label='Title'
        value={value.title}
        onChange={(title) => entity.patch({ title })}
        placeholder='Enter value'
        data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-title`}
      />
      <Field label='Type' data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-type`}>
        <Select
          value={value.type}
          onChange={(event) => {
            const nextType = event.target.value
            if (isOneOf(nextType, TIER_TYPES)) entity.patch({ type: nextType })
          }}
          options={TIER_TYPE_OPTIONS}
          data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-type-select`}
        />
      </Field>
      <Field
        label='Seed'
        error={errorText(errors.seed)}
        slug={`${JACKPOT_TIER_TESTID_PREFIX}-seed`}
        data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-seed`}
      >
        <Input
          value={value.seed}
          onChange={(event) => entity.patch({ seed: event.target.value })}
          placeholder='e.g. 100000'
          data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-seed-input`}
        />
      </Field>
      <Field label='Inactive' data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-inactive`}>
        <Checkbox
          checked={value.inactive}
          onChange={(event) => entity.patch({ inactive: event.target.checked })}
          label='Soft-delete flag'
          data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-inactive-input`}
        />
      </Field>
    </>
  )
}

const IdentificationFields: FC<{ state: EditorState }> = ({ state }) => (
  <FieldGrid>
    <IdRow state={state} />
    <DescriptorRow state={state} />
  </FieldGrid>
)

const DistributionFields: FC<{ state: EditorState }> = ({ state }) => {
  const { entity, errors } = state
  const value = entity.value
  return (
    <FieldGrid>
      <Field
        label='Distribution Type'
        error={errorText(errors.distributionType)}
        data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-distribution-type`}
      >
        <Select
          value={value.distributionType}
          onChange={(event) => {
            const nextDistributionType = event.target.value
            if (isOneOf(nextDistributionType, DISTRIBUTION_TYPES)) {
              entity.patch({ distributionType: nextDistributionType })
            }
          }}
          options={DISTRIBUTION_TYPE_OPTIONS}
          data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-distribution-type-select`}
        />
      </Field>
      <NullableInputField
        label='Max Win Amount'
        error={errorText(errors.maxWinAmount)}
        value={value.maxWinAmount}
        onChange={(maxWinAmount) => entity.patch({ maxWinAmount })}
        placeholder='e.g. 100000.12'
        data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-max-win-amount`}
      />
      {value.distributionType === 'community' && <CommunityFields state={state} />}
    </FieldGrid>
  )
}

const CommunityFields: FC<{ state: EditorState }> = ({ state }) => {
  const { entity, errors } = state
  const value = entity.value
  return (
    <>
      <NullableInputField
        label='Community Pool % (decimal)'
        error={errorText(errors.communityPoolPercentage)}
        value={value.communityPoolPercentage}
        onChange={(communityPoolPercentage) => entity.patch({ communityPoolPercentage })}
        placeholder='0.25'
        data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-community-pool-percentage`}
      />
      <Field
        label='Community Winner Count'
        error={errorText(errors.communityWinnerCount)}
        data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-community-winner-count`}
      >
        <Input
          type='number'
          value={value.communityWinnerCount === null ? '' : String(value.communityWinnerCount)}
          onChange={(event) =>
            entity.patch({
              communityWinnerCount: parseNullableNumberInput(event.target.value),
            })
          }
          placeholder='Enter value'
          data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-community-winner-count-input`}
        />
      </Field>
      <Field
        label='Contribution Window'
        error={errorText(errors.contributionWindow)}
        data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-contribution-window`}
      >
        <Input
          type='number'
          value={value.contributionWindow === null ? '' : String(value.contributionWindow)}
          onChange={(event) =>
            entity.patch({
              contributionWindow: parseNullableNumberInput(event.target.value),
            })
          }
          placeholder='Enter value'
          data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-contribution-window-input`}
        />
      </Field>
    </>
  )
}

const MustDropFields: FC<{ state: EditorState }> = ({ state }) => {
  const { entity, errors } = state
  const value = entity.value
  return (
    <div className={styles.mustDropStack}>
      <Field label='Must Drop' data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-must-drop-enabled`}>
        <Checkbox
          checked={value.mustDropEnabled}
          onChange={(event) => entity.patch({ mustDropEnabled: event.target.checked })}
          label='Force the jackpot to drop within a time window'
          data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-must-drop-enabled-input`}
        />
      </Field>
      {value.mustDropEnabled && (
        <FieldGrid>
          <Field label='Unit' data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-must-drop-unit`}>
            <Select
              value={value.mustDropUnit}
              onChange={(event) => {
                const nextMustDropUnit = event.target.value
                if (isOneOf(nextMustDropUnit, MUST_DROP_UNITS)) entity.patch({ mustDropUnit: nextMustDropUnit })
              }}
              options={MUST_DROP_UNIT_OPTIONS}
              data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-must-drop-unit-select`}
            />
          </Field>
          <Field
            label='Amount'
            error={errorText(errors.mustDropAmount)}
            data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-must-drop-amount`}
          >
            <Input
              type='number'
              value={String(value.mustDropAmount)}
              onChange={(event) =>
                entity.patch({
                  mustDropAmount: parseRequiredNumberInput(event.target.value),
                })
              }
              placeholder='Enter value'
              data-testid={`${JACKPOT_TIER_TESTID_PREFIX}-must-drop-amount-input`}
            />
          </Field>
        </FieldGrid>
      )}
    </div>
  )
}
