import type { FC } from 'react'
import { Field, InlineTableEditor, Input, type InlineTableColumn } from '@/backoffice/retool/shared/ui'
import { GamePicker, type GamePickerBridge } from '@/backoffice/retool/shared/pickers/game-picker'
import type { FreeSpinFallback, FreeSpinReward } from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import type { RewardErrors } from '@/backoffice/retool/shared/pickers/rewards-picker/validation'
import styles from '@/backoffice/retool/shared/pickers/rewards-picker/RewardPicker.module.css'
import {
  appendFallback,
  buildFreeSpinSummary,
  firstFreeSpinError,
  hasFreeSpinError,
  MAX_FREE_SPIN_FALLBACKS,
  nullableTextInput,
  parseIntegerInput,
  parseNullableIntegerInput,
  patchFallbackAt,
} from './FreeSpinForm.model'
import { FormCard } from './FormCard'

/** Props for the free-spin reward form. */
export interface FreeSpinFormProps {
  reward: FreeSpinReward
  errors: RewardErrors | undefined
  gamePicker: GamePickerBridge
  disabledForBonusCode: boolean
  onChange: (next: FreeSpinReward) => void
  onRemove: () => void
}

/**
 * Free-spin reward form — game selector + per-spin fields + up to 2 fallbacks
 * rendered as a compact `InlineTableEditor`. Mirrors prod `FSForm`
 * (RewardItemsModuleShin/src/RewardsItemsContainer.rsx:1682-1935).
 *
 * Occupies the full-width reward row (`full`), while GC/SC/XP et al stay
 * compact.
 */
export const FreeSpinForm: FC<FreeSpinFormProps> = ({
  reward,
  errors,
  gamePicker,
  disabledForBonusCode,
  onChange,
  onRemove,
}) => {
  const hasError = hasFreeSpinError(errors)
  const gameTitle = gamePicker.knownByCode.get(reward.gameCode)?.name ?? reward.gameCode
  const summary = hasError
    ? firstFreeSpinError(errors)
    : buildFreeSpinSummary(gameTitle, reward.count, reward.betValue, reward.fallbacks.length)
  return (
    <FormCard
      type='free_spin'
      summary={summary}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={reward.gameCode.length === 0 || reward.betValue.length === 0}
      full
    >
      <div className={styles.fsBody}>
        <FreeSpinMainFields
          reward={reward}
          errors={errors}
          gamePicker={gamePicker}
          disabled={disabledForBonusCode}
          onChange={onChange}
        />
        <FreeSpinFallbacks reward={reward} errors={errors} gamePicker={gamePicker} onChange={onChange} />
      </div>
    </FormCard>
  )
}

/** Props for the free-spin reward main fields grid (game, prefix, count, bet). */
interface FreeSpinMainFieldsProps {
  reward: FreeSpinReward
  errors: RewardErrors | undefined
  gamePicker: GamePickerBridge
  disabled: boolean
  onChange: (next: FreeSpinReward) => void
}

/** Main fields grid for a free-spin reward (game, prefix, count, bet, level). */
const FreeSpinMainFields: FC<FreeSpinMainFieldsProps> = ({ reward, errors, gamePicker, disabled, onChange }) => (
  <div className={styles.fsMainGrid}>
    <Field label='Game' error={errors?.gameCode} slug='fs-game'>
      <GamePicker
        data-testid='reward-fs-game'
        max={1}
        scope='free_spin'
        value={reward.gameCode.length > 0 ? [reward.gameCode] : []}
        bridge={gamePicker}
        error={errors?.gameCode}
        disabled={disabled}
        onChange={(next) => {
          const code = next[0] ?? ''
          const hit = gamePicker.knownByCode.get(code)
          onChange({
            ...reward,
            gameCode: code,
            supplierCode: hit?.supplierCode ?? reward.supplierCode,
          })
        }}
      />
    </Field>
    <BonusPrefixField reward={reward} error={errors?.bonusCodePrefix} disabled={disabled} onChange={onChange} />
    <Field label='Count' hint='Min 1, max 1000' error={errors?.count} slug='fs-count'>
      <Input
        data-testid='reward-fs-count'
        type='number'
        value={reward.count}
        disabled={disabled}
        mono
        error={errors?.count}
        onChange={(e) => onChange({ ...reward, count: parseIntegerInput(e.target.value) })}
      />
    </Field>
    <Field
      label='Bet value'
      hint='0 allowed only for Bgaming / Netgaming, max 10'
      error={errors?.betValue}
      slug='fs-bet-value'
    >
      <Input
        data-testid='reward-fs-bet-value'
        value={reward.betValue}
        placeholder='0.10'
        disabled={disabled}
        mono
        error={errors?.betValue}
        onChange={(e) => onChange({ ...reward, betValue: e.target.value })}
      />
    </Field>
    <BetLevelField reward={reward} error={errors?.betLevel} disabled={disabled} onChange={onChange} />
  </div>
)

/** Props for the bonus-prefix field mirroring backend/reward FreeSpinReward.java. */
interface BonusPrefixFieldProps {
  reward: FreeSpinReward
  error?: string
  disabled: boolean
  onChange: (next: FreeSpinReward) => void
}

/** Bonus-prefix input mirroring retool/remote-admin RewardItemsModuleShin. */
const BonusPrefixField: FC<BonusPrefixFieldProps> = ({ reward, error, disabled, onChange }) => (
  <Field label='Bonus prefix' hint='Length: 1-10 characters. Allowed: A-Z, a-z, 0-9.' error={error} slug='fs-prefix'>
    <Input
      data-testid='reward-fs-bonus-prefix'
      value={reward.bonusCodePrefix ?? ''}
      placeholder='WELCOME'
      disabled={disabled}
      mono
      error={error}
      onChange={(e) => {
        const v = e.target.value
        onChange({ ...reward, bonusCodePrefix: nullableTextInput(v) })
      }}
    />
  </Field>
)

/** Props for the required bet-level numeric field on a free-spin reward. */
interface BetLevelFieldProps {
  reward: FreeSpinReward
  error?: string
  disabled: boolean
  onChange: (next: FreeSpinReward) => void
}

/** Required bet-level field — empty string maps to null and fails validation. */
const BetLevelField: FC<BetLevelFieldProps> = ({ reward, error, disabled, onChange }) => (
  <Field label='Bet level' hint='Required; min 1' error={error} slug='fs-bet-level'>
    <Input
      data-testid='reward-fs-bet-level'
      type='number'
      value={reward.betLevel ?? ''}
      disabled={disabled}
      mono
      error={error}
      onChange={(e) => {
        const v = e.target.value
        onChange({
          ...reward,
          betLevel: parseNullableIntegerInput(v),
        })
      }}
    />
  </Field>
)

/** Props for the inline fallbacks editor inside the free-spin form. */
interface FreeSpinFallbacksProps {
  reward: FreeSpinReward
  errors: RewardErrors | undefined
  gamePicker: GamePickerBridge
  onChange: (next: FreeSpinReward) => void
}

/** Inline editor for the ordered fallback list rendered inside FreeSpinForm. */
const FreeSpinFallbacks: FC<FreeSpinFallbacksProps> = ({ reward, errors, gamePicker, onChange }) => {
  const columns = buildFallbackColumns(gamePicker, errors?.fallbacks)
  return (
    <InlineTableEditor<FreeSpinFallback>
      data-testid='fs-fallbacks'
      title='Fallbacks'
      hint='Tried in order if the primary game is unavailable.'
      columns={columns}
      rows={reward.fallbacks}
      max={MAX_FREE_SPIN_FALLBACKS}
      emptyLabel='No fallbacks configured.'
      addLabel='Add fallback'
      onPatch={(i, patch) => {
        onChange({ ...reward, fallbacks: patchFallbackAt(reward.fallbacks, i, patch) })
      }}
      onAdd={() => {
        const nextFallbacks = appendFallback(reward.fallbacks)
        if (nextFallbacks.length > reward.fallbacks.length) {
          onChange({ ...reward, fallbacks: nextFallbacks })
        }
      }}
      onRemove={(i) =>
        onChange({
          ...reward,
          fallbacks: reward.fallbacks.filter((_, j) => j !== i),
        })
      }
    />
  )
}

/** Compose the inline-table column list for the free-spin fallback editor. */
function buildFallbackColumns(
  gamePicker: GamePickerBridge,
  fbErrors: RewardErrors['fallbacks'],
): InlineTableColumn<FreeSpinFallback>[] {
  return [
    fallbackGameColumn(gamePicker, fbErrors),
    fallbackCountColumn(fbErrors),
    fallbackBetValueColumn(fbErrors),
    fallbackBetLevelColumn(fbErrors),
    fallbackPrefixColumn(fbErrors),
  ]
}

/** Per-row fallback validation errors keyed by row index. */
type FbErrors = RewardErrors['fallbacks']

/** Game column factory for the free-spin fallback table — picks via GamePicker. */
function fallbackGameColumn(gamePicker: GamePickerBridge, fbErrors: FbErrors): InlineTableColumn<FreeSpinFallback> {
  return {
    key: 'game',
    header: 'Game',
    render: (row, i, patch) => (
      <GamePicker
        data-testid={`fs-fallback-game-${i}`}
        max={1}
        scope='free_spin'
        value={row.gameCode.length > 0 ? [row.gameCode] : []}
        bridge={gamePicker}
        error={fbErrors?.get(i)?.gameCode}
        onChange={(next) => {
          const code = next[0] ?? ''
          const hit = gamePicker.knownByCode.get(code)
          patch({
            gameCode: code,
            supplierCode: hit?.supplierCode ?? row.supplierCode,
          })
        }}
      />
    ),
  }
}

/** Count column factory for the free-spin fallback table. */
function fallbackCountColumn(fbErrors: FbErrors): InlineTableColumn<FreeSpinFallback> {
  return {
    key: 'count',
    header: 'Count',
    colWidth: '5.5rem',
    render: (row, i, patch) => (
      <Input
        data-testid={`fs-fallback-count-${i}`}
        type='number'
        mono
        value={row.count}
        error={fbErrors?.get(i)?.count}
        onChange={(e) => patch({ count: parseIntegerInput(e.target.value) })}
      />
    ),
  }
}

/** Bet-value column factory for the free-spin fallback table. */
function fallbackBetValueColumn(fbErrors: FbErrors): InlineTableColumn<FreeSpinFallback> {
  return {
    key: 'betValue',
    header: 'Bet value',
    colWidth: '6.5rem',
    render: (row, i, patch) => (
      <Input
        data-testid={`fs-fallback-bet-${i}`}
        mono
        value={row.betValue}
        placeholder='0.10'
        error={fbErrors?.get(i)?.betValue}
        onChange={(e) => patch({ betValue: e.target.value })}
      />
    ),
  }
}

/** Required bet-level column factory for the free-spin fallback table. */
function fallbackBetLevelColumn(fbErrors: FbErrors): InlineTableColumn<FreeSpinFallback> {
  return {
    key: 'betLevel',
    header: 'Bet level',
    colWidth: '6.5rem',
    render: (row, i, patch) => (
      <Input
        data-testid={`fs-fallback-bet-level-${i}`}
        type='number'
        mono
        value={row.betLevel ?? ''}
        error={fbErrors?.get(i)?.betLevel}
        onChange={(e) => {
          const v = e.target.value
          patch({
            betLevel: parseNullableIntegerInput(v),
          })
        }}
      />
    ),
  }
}

/** Bonus-prefix column factory for the free-spin fallback table. */
function fallbackPrefixColumn(fbErrors: FbErrors): InlineTableColumn<FreeSpinFallback> {
  return {
    key: 'prefix',
    header: 'Bonus prefix',
    render: (row, i, patch) => (
      <Input
        data-testid={`fs-fallback-prefix-${i}`}
        mono
        value={row.bonusCodePrefix ?? ''}
        placeholder='WELCOME'
        error={fbErrors?.get(i)?.bonusCodePrefix}
        onChange={(e) => {
          const v = e.target.value
          patch({ bonusCodePrefix: nullableTextInput(v) })
        }}
      />
    ),
  }
}
