import { useCallback, useEffect, useMemo, type FC } from 'react'
import { Banner } from '@/backoffice/retool/shared/ui'
import { useHydrateMissingPickerCodes } from '@/backoffice/retool/shared/pickers/common'
import type { RewardPickerConfig } from './config'
import { blankReward, type RandomRewardReward, type Reward, type RewardType } from './types'
import type { RewardListErrors } from './validation'
import styles from './RewardPicker.module.css'
import { rerankList, removeType, rewardOfType, upsertByType } from './helpers'
import { TypeToggles } from './parts/TypeToggles'
import { GcCoinForm } from './parts/GcCoinForm'
import { ScCoinForm } from './parts/ScCoinForm'
import { FreeSpinForm } from './parts/FreeSpinForm'
import { PurchaseOfferForm } from './parts/PurchaseOfferForm'
import { XpVariantForm } from './parts/XpVariantForm'
import { RandomRewardForm } from './parts/RandomRewardForm'
import { CrossBrandForm } from './parts/CrossBrandForm'
import {
  AvatarFrameForm,
  AvatarRewardForm,
  CardRewardForm,
  CollectiblePackRewardForm,
  GameCreditForm,
  MetaGameProgressForm,
  ThirdPartyForm,
  UsdRewardForm,
} from './parts/ExtendedRewardForms'
import { NoWinNotice } from './parts/NoWinNotice'
import {
  applyRandomRewardCodes,
  collectActiveTypes,
  collectDisabledTypes,
  collectRandomRewardEntries,
  indexOfType,
  toggleType,
} from './RewardPicker.model'

/** Public API of the reusable RewardPicker. */
export interface RewardPickerProps {
  value: readonly Reward[]
  onChange: (next: Reward[]) => void
  errors?: RewardListErrors
  config: RewardPickerConfig
  'data-testid'?: string
}

/**
 * RewardPicker — the reusable bundle-composition UI shared across every
 * gaming feature. Feature wrappers pass `value` (the flat reward list) and
 * receive a re-ranked replacement via onChange. No Retool state hooks fire
 * inside the picker so it can be embedded multiple times per page.
 */
export const RewardPicker: FC<RewardPickerProps> = ({
  value,
  onChange,
  errors,
  config,
  'data-testid': testid = 'reward-picker',
}) => {
  const activeTypes = useMemo(() => collectActiveTypes(value), [value])
  const disabledTypes = useMemo(() => collectDisabledTypes(activeTypes, config), [activeTypes, config])

  // Prod parity (RewardsItemsContainer.rsx): the random-reward templates
  // catalog populates the toggle's disabled state. With the new picker
  // surface we fire a single eager prefetch on mount so `totalCount` is
  // known before the user clicks anything. Prefetch is a no-op after the
  // first call (guarded by the bridge's own hasPrefetched flag).
  const picker = config.catalogs.randomRewardPicker
  const randomRewardVisible = config.visibleTypes.includes('random_reward')
  const activeOnly = config.randomRewardActiveOnly
  useEffect(() => {
    if (randomRewardVisible) picker.prefetch({ active: activeOnly })
  }, [randomRewardVisible, picker, activeOnly])

  // Hydrate names for saved RR codes eagerly so the picker trigger + form
  // summary render human labels on mount, not raw UUIDs.
  const savedRrCodesKey = useMemo(
    () =>
      value
        .filter((r): r is RandomRewardReward => r.type === 'random_reward')
        .map((r) => r.randomRewardTemplateCode)
        .filter((c) => c.length > 0)
        .join('|'),
    [value],
  )
  useHydrateMissingPickerCodes({
    enabled: savedRrCodesKey.length > 0,
    triggerKey: savedRrCodesKey,
    codes: savedRrCodesKey.length > 0 ? savedRrCodesKey.split('|') : [],
    filter: { active: activeOnly },
    bridge: picker,
  })

  const emit = useCallback((next: readonly Reward[]) => onChange(rerankList(next)), [onChange])

  const onToggle = useCallback(
    (type: RewardType) => emit(toggleType(value, type, activeTypes)),
    [value, activeTypes, emit],
  )

  return (
    <div className={styles.root} data-testid={testid}>
      <TypeToggles
        visibleTypes={config.visibleTypes}
        activeTypes={activeTypes}
        disabledTypes={disabledTypes}
        onToggle={onToggle}
      />

      {errors?.list !== undefined && errors.list.length > 0 && (
        <Banner tone='error' data-testid='reward-picker-list-error'>
          {errors.list}
        </Banner>
      )}

      <PickerForms value={value} activeTypes={activeTypes} errors={errors} config={config} emit={emit} />
    </div>
  )
}

// ── Dispatch helpers ─────────────────────────────────────────────────────────

/** Shared props passed to each grouped form section in the rewards picker. */
interface PickerFormsProps {
  value: readonly Reward[]
  activeTypes: ReadonlySet<RewardType>
  errors: RewardListErrors | undefined
  config: RewardPickerConfig
  emit: (next: readonly Reward[]) => void
}

/** Render every active reward subform in the canonical bundle order. */
const PickerForms: FC<PickerFormsProps> = (props) => {
  const { activeTypes } = props
  const hasOtherForms = Array.from(activeTypes).some((type) => type !== 'free_spin')
  return (
    <>
      {hasOtherForms && (
        <div className={styles.formsGrid} data-testid='reward-picker-forms-grid'>
          <CoinForms {...props} />
          <OfferAndXpForms {...props} />
          {activeTypes.has('random_reward') && (
            <RandomRewardsSection value={props.value} errors={props.errors} config={props.config} emit={props.emit} />
          )}
          <BrandAndNoWinForms {...props} />
          <ConditionalBrandRewardForms {...props} />
          <ExtendedRewardForms {...props} />
        </div>
      )}
      {activeTypes.has('free_spin') && (
        <div className={styles.freeSpinRow} data-testid='reward-picker-free-spin-row'>
          <FreeSpinFormSection {...props} />
        </div>
      )}
    </>
  )
}

/** Render the gc/sc-coin reward subforms when active. */
const CoinForms: FC<PickerFormsProps> = ({ value, activeTypes, errors, config, emit }) => {
  const perReward = errors?.perReward
  const removeAllOfType = createRemoveAllOfType(value, emit)
  return (
    <>
      {activeTypes.has('gc_coin') && (
        <GcCoinForm
          reward={rewardOfType(value, 'gc_coin') ?? blankReward('gc_coin', 0)}
          errors={perReward?.get(indexOfType(value, 'gc_coin'))}
          gcMax={config.gcMax}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('gc_coin')}
        />
      )}
      {activeTypes.has('sc_coin') && (
        <ScCoinForm
          reward={rewardOfType(value, 'sc_coin') ?? blankReward('sc_coin', 0)}
          errors={perReward?.get(indexOfType(value, 'sc_coin'))}
          scMax={config.scMax}
          showScBonus={config.showScBonus}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('sc_coin')}
        />
      )}
    </>
  )
}

/** Render the free-spin reward subform in its own full-width row. */
const FreeSpinFormSection: FC<PickerFormsProps> = ({ value, errors, config, emit }) => {
  const perReward = errors?.perReward
  const removeAllOfType = createRemoveAllOfType(value, emit)
  const freeSpin = rewardOfType(value, 'free_spin')
  return (
    <FreeSpinForm
      reward={freeSpin ?? blankReward('free_spin', 0)}
      errors={perReward?.get(indexOfType(value, 'free_spin'))}
      gamePicker={config.catalogs.gamePicker}
      disabledForBonusCode={config.disableFreeSpinIfBonusCode && (freeSpin?.bonusCode ?? '').length > 0}
      onChange={(next) => emit(upsertByType(value, next))}
      onRemove={removeAllOfType('free_spin')}
    />
  )
}

/** Render the purchase-offer and xp-variant reward subforms when active. */
const OfferAndXpForms: FC<PickerFormsProps> = ({ value, activeTypes, errors, config, emit }) => {
  const perReward = errors?.perReward
  const removeAllOfType = createRemoveAllOfType(value, emit)
  return (
    <>
      {activeTypes.has('purchase_offer') && (
        <PurchaseOfferForm
          reward={rewardOfType(value, 'purchase_offer') ?? blankReward('purchase_offer', 0)}
          errors={perReward?.get(indexOfType(value, 'purchase_offer'))}
          offerPicker={config.catalogs.offerPicker}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('purchase_offer')}
        />
      )}
      {activeTypes.has('xp_variant') && (
        <XpVariantForm
          reward={rewardOfType(value, 'xp_variant') ?? blankReward('xp_variant', 0)}
          errors={perReward?.get(indexOfType(value, 'xp_variant'))}
          picker={config.catalogs.xpVariantPicker}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('xp_variant')}
        />
      )}
    </>
  )
}

/** Render the cross-brand subform plus the no-win exclusive notice. */
const BrandAndNoWinForms: FC<PickerFormsProps> = ({ value, activeTypes, errors, emit }) => {
  const perReward = errors?.perReward
  const removeAllOfType = createRemoveAllOfType(value, emit)
  return (
    <>
      {activeTypes.has('cross_brand') && (
        <CrossBrandForm
          reward={rewardOfType(value, 'cross_brand') ?? blankReward('cross_brand', 0)}
          errors={perReward?.get(indexOfType(value, 'cross_brand'))}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('cross_brand')}
        />
      )}
      {activeTypes.has('no_win') && <NoWinNotice onRemove={removeAllOfType('no_win')} />}
    </>
  )
}

/** Render brand/config-gated prod reward families when active. */
const ConditionalBrandRewardForms: FC<PickerFormsProps> = ({ value, activeTypes, errors, emit }) => {
  const perReward = errors?.perReward
  const removeAllOfType = createRemoveAllOfType(value, emit)
  const card = rewardOfType(value, 'card') ?? rewardOfType(value, 'card_reward')
  return (
    <>
      {(activeTypes.has('card') || activeTypes.has('card_reward')) && (
        <CardRewardForm
          reward={card ?? blankReward('card', 0)}
          errors={perReward?.get(indexOfType(value, card?.type === 'card_reward' ? 'card_reward' : 'card'))}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={() => emit(removeType(removeType(value, 'card'), 'card_reward'))}
        />
      )}
      {activeTypes.has('game_credit') && (
        <GameCreditForm
          reward={rewardOfType(value, 'game_credit') ?? blankReward('game_credit', 0)}
          errors={perReward?.get(indexOfType(value, 'game_credit'))}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('game_credit')}
        />
      )}
      {activeTypes.has('usd') && (
        <UsdRewardForm
          reward={rewardOfType(value, 'usd') ?? blankReward('usd', 0)}
          errors={perReward?.get(indexOfType(value, 'usd'))}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('usd')}
        />
      )}
    </>
  )
}

/** Render the third-party and meta-game-progress reward subforms when active. */
const ExtendedRewardForms: FC<PickerFormsProps> = ({ value, activeTypes, errors, emit }) => {
  const perReward = errors?.perReward
  const removeAllOfType = createRemoveAllOfType(value, emit)
  return (
    <>
      {activeTypes.has('third_party') && (
        <ThirdPartyForm
          reward={rewardOfType(value, 'third_party') ?? blankReward('third_party', 0)}
          errors={perReward?.get(indexOfType(value, 'third_party'))}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('third_party')}
        />
      )}
      {activeTypes.has('avatar_frame') && (
        <AvatarFrameForm
          reward={rewardOfType(value, 'avatar_frame') ?? blankReward('avatar_frame', 0)}
          errors={perReward?.get(indexOfType(value, 'avatar_frame'))}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('avatar_frame')}
        />
      )}
      {activeTypes.has('collectible_pack') && (
        <CollectiblePackRewardForm
          reward={rewardOfType(value, 'collectible_pack') ?? blankReward('collectible_pack', 0)}
          errors={perReward?.get(indexOfType(value, 'collectible_pack'))}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('collectible_pack')}
        />
      )}
      {activeTypes.has('avatar') && (
        <AvatarRewardForm
          reward={rewardOfType(value, 'avatar') ?? blankReward('avatar', 0)}
          errors={perReward?.get(indexOfType(value, 'avatar'))}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('avatar')}
        />
      )}
      {activeTypes.has('meta_game_progress_points') && (
        <MetaGameProgressForm
          reward={rewardOfType(value, 'meta_game_progress_points') ?? blankReward('meta_game_progress_points', 0)}
          errors={perReward?.get(indexOfType(value, 'meta_game_progress_points'))}
          onChange={(next) => emit(upsertByType(value, next))}
          onRemove={removeAllOfType('meta_game_progress_points')}
        />
      )}
    </>
  )
}

/** Props for the random-rewards multi-template subsection of the rewards picker. */
interface RandomRewardsSectionProps {
  value: readonly Reward[]
  errors: RewardListErrors | undefined
  config: RewardPickerConfig
  emit: (next: readonly Reward[]) => void
}

/** Render the random-reward picker section, mapping template codes to atoms. */
const RandomRewardsSection: FC<RandomRewardsSectionProps> = ({ value, errors, config, emit }) => {
  const entries = collectRandomRewardEntries(value)
  const errorsByIndex = errors?.perReward ?? new Map()
  const onApplyCodes = (codes: readonly string[]): void => {
    emit(applyRandomRewardCodes(value, codes))
  }
  return (
    <RandomRewardForm
      entries={entries}
      errorsByIndex={errorsByIndex}
      picker={config.catalogs.randomRewardPicker}
      maxEntries={config.maxRandomRewards}
      activeOnly={config.randomRewardActiveOnly}
      onApplyCodes={onApplyCodes}
      onRemoveAll={() => emit(removeType(value, 'random_reward'))}
    />
  )
}

/** Build the shared per-section remover factory for active reward cards. */
function createRemoveAllOfType(
  value: readonly Reward[],
  emit: (next: readonly Reward[]) => void,
): (type: RewardType) => () => void {
  return (type) => () => {
    emit(removeType(value, type))
  }
}
