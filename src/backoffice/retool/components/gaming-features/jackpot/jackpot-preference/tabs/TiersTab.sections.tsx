import { type FC, useMemo } from 'react'
import { Badge, Banner, Button, Checkbox, Field, Input, Stack, Text } from '@/backoffice/retool/shared/ui'
import { emptyStringToNull } from '@/backoffice/retool/shared/list'
import { isEnabledToggleBlocked } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/helpers'
import type {
  EmbeddedTierRow,
  JackpotPreference,
} from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/model/types'
import type { PreferenceErrors } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/validation/validation'
import styles from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preference/JackpotPreferenceEditor.module.css'
import {
  computeComplementContributionStake,
  emptyCellToNull,
  isChanceSumValid,
  isStakeSumValid,
  type TierSums,
} from './TiersTab.model'
import type { TiersTabProps } from './TiersTab.types'

const TESTID = 'jackpot-preference'

/** Render props for the Tiers tab after draft rows and active sums are resolved. */
export interface TiersTabViewProps extends Omit<TiersTabProps, 'tiers'> {
  tiers: readonly EmbeddedTierRow[]
  sums: TierSums
  onTierChange: (id: number, patch: Partial<EmbeddedTierRow>) => void
}

/** View-only shell for the preference Tiers tab. */
export const TiersTabView: FC<TiersTabViewProps> = (props) => (
  <Stack direction='column' gap='lg'>
    {props.preferenceDisabledFromLastTierSave && (
      <Banner tone='warning' data-testid={`${TESTID}-tier-save-disabled-banner`}>
        The last tier save auto-disabled this preference (no active tier remains, or a single-type preference now has
        more than one active tier). Adjust the tier list and re-enable.
      </Banner>
    )}
    <EnabledField value={props.value} errors={props.errors} tiers={props.tiers} onChange={props.onChange} />
    <TiersSection {...props} />
  </Stack>
)

const EnabledField: FC<{
  value: JackpotPreference
  errors: PreferenceErrors
  tiers: readonly EmbeddedTierRow[]
  onChange: (patch: Partial<JackpotPreference>) => void
}> = ({ value, errors, tiers, onChange }) => {
  const guard = useMemo(() => isEnabledToggleBlocked(value, tiers), [value, tiers])
  return (
    <Field
      label='Enabled'
      error={emptyStringToNull(errors.enabled)}
      hint={guard.blocked ? `Cannot enable yet ${guard.reason}` : undefined}
      data-testid={`${TESTID}-enabled`}
    >
      <Checkbox
        checked={value.enabled}
        disabled={guard.blocked}
        onChange={(event) => onChange({ enabled: event.target.checked })}
        label='Active for players.'
        data-testid={`${TESTID}-enabled-input`}
      />
    </Field>
  )
}

const TiersSection: FC<TiersTabViewProps> = ({
  tiers,
  isEdit,
  isSavingChances,
  saveChancesError,
  showInactiveTiers,
  sums,
  onAddTier,
  onEditTier,
  onSaveChances,
  onShowInactiveTiersChange,
  onTierChange,
}) => {
  const sumChanceOk = isChanceSumValid(sums)
  const sumStakeOk = isStakeSumValid(sums)
  const chancesValid = sumChanceOk && sumStakeOk
  return (
    <div className={styles.tiersSection} data-testid={`${TESTID}-tiers-section`}>
      <div className={styles.tiersToolbar}>
        <Button variant='secondary' onClick={onAddTier} disabled={!isEdit} data-testid={`${TESTID}-add-tier`}>
          + Add Tier
        </Button>
        <Button
          variant='primary'
          onClick={() => onSaveChances(tiers)}
          disabled={!isEdit || isSavingChances || !chancesValid}
          data-testid={`${TESTID}-save-chances`}
        >
          {isSavingChances ? 'Saving chances…' : 'Save Chances'}
        </Button>
        <Checkbox
          checked={showInactiveTiers}
          disabled={!isEdit}
          onChange={(event) => onShowInactiveTiersChange(event.target.checked)}
          label='Show inactive'
          data-testid={`${TESTID}-show-inactive-tiers`}
        />
      </div>
      {!isEdit && (
        <Text size='sm' tone='muted'>
          Save the new preference first, then add tiers.
        </Text>
      )}
      {saveChancesError !== null && (
        <Banner tone='error' data-testid={`${TESTID}-save-chances-error`}>
          {saveChancesError}
        </Banner>
      )}
      {!sumChanceOk && tiers.length > 0 && (
        <Banner tone='warning' data-testid={`${TESTID}-sum-chance-warning`}>
          Sum active chance = {sums.chance.toFixed(4)}; must equal 1.
        </Banner>
      )}
      {!sumStakeOk && (
        <Banner tone='warning' data-testid={`${TESTID}-sum-stake-warning`}>
          Sum active contribution stake = {sums.stake.toFixed(4)}; must be at most 1.
        </Banner>
      )}
      <div className={styles.tableScroll}>
        <TiersTable tiers={tiers} sums={sums} onEditTier={onEditTier} onTierChange={onTierChange} />
      </div>
    </div>
  )
}

const TiersTable: FC<{
  tiers: readonly EmbeddedTierRow[]
  sums: TierSums
  onEditTier: (row: EmbeddedTierRow) => void
  onTierChange: (id: number, patch: Partial<EmbeddedTierRow>) => void
}> = ({ tiers, sums, onEditTier, onTierChange }) => (
  <table className={styles.tiersTable} data-testid={`${TESTID}-tiers-table`}>
    <thead>
      <tr>
        <th>ID</th>
        <th>Inactive</th>
        <th>Drop Probability</th>
        <th>Seed</th>
        <th>CS %</th>
        <th>NCS %</th>
        <th>CCS %</th>
        <th>Title</th>
        <th>Type</th>
        <th />
      </tr>
    </thead>
    <tbody>
      {tiers.map((tier) => (
        <TierRow key={tier.id} row={tier} onEdit={onEditTier} onChange={onTierChange} />
      ))}
      {tiers.length === 0 && (
        <tr>
          <td className={styles.emptyCell} colSpan={10}>
            <Text size='sm' tone='muted'>
              No tiers. Click Add Tier to create one.
            </Text>
          </td>
        </tr>
      )}
    </tbody>
    {tiers.length > 0 && (
      <tfoot>
        <tr>
          <td className={styles.summaryCell} colSpan={2}>
            Active total
          </td>
          <td className={styles.numericCell}>{sums.chance.toFixed(4)}</td>
          <td />
          <td className={styles.numericCell}>{sums.stake.toFixed(4)}</td>
          <td colSpan={5} />
        </tr>
      </tfoot>
    )}
  </table>
)

const TierRow: FC<{
  row: EmbeddedTierRow
  onEdit: (row: EmbeddedTierRow) => void
  onChange: (id: number, patch: Partial<EmbeddedTierRow>) => void
}> = ({ row, onEdit, onChange }) => {
  const complementContributionStake = computeComplementContributionStake(row)
  return (
    <tr data-testid={`${TESTID}-tier-row-${String(row.id)}`}>
      <td className={styles.monoCell}>{row.id}</td>
      <td className={styles.statusCell}>
        <Badge tone={row.inactive ? 'warning' : 'neutral'} size='sm'>
          {row.inactive ? 'Yes' : 'No'}
        </Badge>
      </td>
      <td className={styles.editableNumericCell}>
        <Input
          type='number'
          value={row.chance ?? ''}
          disabled={row.inactive}
          onChange={(event) =>
            onChange(row.id, {
              chance: emptyCellToNull(event.target.value),
            })
          }
          data-testid={`${TESTID}-tier-${String(row.id)}-chance-input`}
        />
      </td>
      <td className={styles.numericCell}>{row.seed ?? '-'}</td>
      <td className={styles.editableNumericCell}>
        <Input
          type='number'
          value={row.contributionStake ?? ''}
          disabled={row.inactive}
          onChange={(event) =>
            onChange(row.id, {
              contributionStake: emptyCellToNull(event.target.value),
            })
          }
          data-testid={`${TESTID}-tier-${String(row.id)}-contribution-stake-input`}
        />
      </td>
      <td className={styles.editableNumericCell}>
        <Input
          type='number'
          value={row.nextContributionStake ?? ''}
          disabled={row.inactive}
          onChange={(event) =>
            onChange(row.id, {
              nextContributionStake: emptyCellToNull(event.target.value),
            })
          }
          data-testid={`${TESTID}-tier-${String(row.id)}-next-contribution-stake-input`}
        />
      </td>
      <td className={styles.numericCell}>{complementContributionStake.toFixed(4)}</td>
      <td>{row.title ?? '-'}</td>
      <td className={styles.monoCell}>{row.type ?? '-'}</td>
      <td className={styles.actionCell}>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => onEdit(row)}
          data-testid={`${TESTID}-edit-tier-${String(row.id)}`}
        >
          Edit
        </Button>
      </td>
    </tr>
  )
}
