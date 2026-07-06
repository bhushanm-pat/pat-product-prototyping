import type { FC } from 'react'
import { isSharedAvatarFrameId } from '@/shared/gamification/achievements'
import { isPackType } from '@/shared/gamification/cardCollections'
import { Input, Select } from '@/backoffice/retool/shared/ui'
import type {
  AvatarFrameReward,
  AvatarReward,
  CardLegacyReward,
  CardReward,
  CollectiblePackReward,
  GameCreditReward,
  MetaGameProgressReward,
  ThirdPartyReward,
  UsdReward,
} from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import {
  AVATAR_FRAME_REWARD_OPTIONS,
  AVATAR_REWARD_OPTIONS as AVATAR_OPTIONS,
  CARD_PACK_REWARD_OPTIONS,
} from '@/backoffice/retool/shared/pickers/rewards-picker/types'
import type { RewardErrors } from '@/backoffice/retool/shared/pickers/rewards-picker/validation'
import styles from '@/backoffice/retool/shared/pickers/rewards-picker/RewardPicker.module.css'
import { fieldSummary, hasMessage } from './formSummary'
import { FormCard } from './FormCard'
import { InlineField } from './InlineField'

/** Form for prod card rewards selected from no-loss card catalog. */
export const CardRewardForm: FC<{
  reward: CardReward | CardLegacyReward
  errors: RewardErrors | undefined
  onChange: (next: CardReward | CardLegacyReward) => void
  onRemove: () => void
}> = ({ reward, errors, onChange, onRemove }) => {
  const code = reward.rewardCode ?? ''
  const hasError = hasMessage(errors?.rewardCode)
  return (
    <FormCard
      type='card'
      summary={fieldSummary(code, errors?.rewardCode)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={code.length === 0}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='Card reward code' error={errors?.rewardCode}>
          <Input
            data-testid='reward-card-code'
            value={code}
            error={errors?.rewardCode}
            onChange={(e) =>
              onChange({
                ...reward,
                rewardCode: e.target.value.length > 0 ? e.target.value : null,
              })
            }
          />
        </InlineField>
      </div>
    </FormCard>
  )
}

/** Form for prod game-credit rewards. */
export const GameCreditForm: FC<{
  reward: GameCreditReward
  errors: RewardErrors | undefined
  onChange: (next: GameCreditReward) => void
  onRemove: () => void
}> = ({ reward, errors, onChange, onRemove }) => {
  const hasError = hasMessage(errors?.bonusCode)
  return (
    <FormCard
      type='game_credit'
      summary={fieldSummary(reward.bonusCode, errors?.bonusCode)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={reward.bonusCode.length === 0}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='Bonus code' error={errors?.bonusCode}>
          <Input
            data-testid='reward-game-credit-bonus-code'
            value={reward.bonusCode}
            error={errors?.bonusCode}
            onChange={(e) => onChange({ ...reward, bonusCode: e.target.value })}
          />
        </InlineField>
      </div>
    </FormCard>
  )
}

/** Form for prod USD payout rewards. */
export const UsdRewardForm: FC<{
  reward: UsdReward
  errors: RewardErrors | undefined
  onChange: (next: UsdReward) => void
  onRemove: () => void
}> = ({ reward, errors, onChange, onRemove }) => {
  const hasError = hasMessage(errors?.amount)
  return (
    <FormCard
      type='usd'
      summary={fieldSummary(reward.amount, errors?.amount)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={reward.amount.length === 0}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='Amount' error={errors?.amount}>
          <Input
            data-testid='reward-usd-amount'
            value={reward.amount}
            inputMode='decimal'
            error={errors?.amount}
            onChange={(e) => onChange({ ...reward, amount: e.target.value })}
          />
        </InlineField>
      </div>
    </FormCard>
  )
}

/** Form for the production third-party reward family. */
export const ThirdPartyForm: FC<{
  reward: ThirdPartyReward
  errors: RewardErrors | undefined
  onChange: (next: ThirdPartyReward) => void
  onRemove: () => void
}> = ({ reward, errors, onChange, onRemove }) => {
  const hasError = hasMessage(errors?.thirdPartyRewardCode)
  return (
    <FormCard
      type='third_party'
      summary={fieldSummary(reward.thirdPartyRewardCode, errors?.thirdPartyRewardCode)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={reward.thirdPartyRewardCode.length === 0}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='Third-party code' error={errors?.thirdPartyRewardCode}>
          <Input
            data-testid='reward-third-party-code'
            value={reward.thirdPartyRewardCode}
            error={errors?.thirdPartyRewardCode}
            onChange={(e) => onChange({ ...reward, thirdPartyRewardCode: e.target.value })}
          />
        </InlineField>
      </div>
    </FormCard>
  )
}

/** Form for prototype collectible card-pack rewards backed by Card Collections config. */
export const CollectiblePackRewardForm: FC<{
  reward: CollectiblePackReward
  errors: RewardErrors | undefined
  onChange: (next: CollectiblePackReward) => void
  onRemove: () => void
}> = ({ reward, errors, onChange, onRemove }) => {
  const hasError = hasMessage(errors?.packType)
  const label = CARD_PACK_REWARD_OPTIONS.find((option) => option.value === reward.packType)?.label ?? ''
  return (
    <FormCard
      type='collectible_pack'
      summary={fieldSummary(label, errors?.packType)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={hasError}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='Card pack' error={errors?.packType}>
          <Select
            data-testid='reward-card-pack-type'
            value={reward.packType}
            options={CARD_PACK_REWARD_OPTIONS}
            error={errors?.packType}
            onChange={(e) => {
              const packType = e.target.value
              if (!isPackType(packType)) return
              onChange({ ...reward, packType })
            }}
          />
        </InlineField>
      </div>
    </FormCard>
  )
}

/** Form for prototype avatar-frame cosmetic rewards. */
export const AvatarFrameForm: FC<{
  reward: AvatarFrameReward
  errors: RewardErrors | undefined
  onChange: (next: AvatarFrameReward) => void
  onRemove: () => void
}> = ({ reward, errors, onChange, onRemove }) => {
  const hasError = hasMessage(errors?.frameId)
  const label = AVATAR_FRAME_REWARD_OPTIONS.find((option) => option.value === reward.frameId)?.label ?? ''
  return (
    <FormCard
      type='avatar_frame'
      summary={fieldSummary(label, errors?.frameId)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={hasError}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='Avatar frame' error={errors?.frameId}>
          <Select
            data-testid='reward-avatar-frame-id'
            value={reward.frameId}
            options={AVATAR_FRAME_REWARD_OPTIONS}
            error={errors?.frameId}
            onChange={(e) => {
              const frameId = e.target.value
              if (!isSharedAvatarFrameId(frameId)) return
              onChange({ ...reward, frameId })
            }}
          />
        </InlineField>
      </div>
    </FormCard>
  )
}

/** Form for prototype profile-avatar rewards backed by Gamification Suite avatar sets. */
export const AvatarRewardForm: FC<{
  reward: AvatarReward
  errors: RewardErrors | undefined
  onChange: (next: AvatarReward) => void
  onRemove: () => void
}> = ({ reward, errors, onChange, onRemove }) => {
  const hasError = hasMessage(errors?.avatarId)
  const label = AVATAR_OPTIONS.find((option) => option.value === reward.avatarId)?.label ?? ''
  return (
    <FormCard
      type='avatar'
      summary={fieldSummary(label, errors?.avatarId)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={hasError}
    >
      <div className={styles.fieldsRow}>
        <InlineField label='Avatar' error={errors?.avatarId}>
          <Select
            data-testid='reward-avatar-id'
            value={reward.avatarId}
            options={AVATAR_OPTIONS}
            error={errors?.avatarId}
            onChange={(e) => onChange({ ...reward, avatarId: e.target.value })}
          />
        </InlineField>
      </div>
    </FormCard>
  )
}

/** Form for the production meta-game-progress reward family.
 *  Mirrors prod admin DTO MetaGameProgressReward — gameType, templateCode,
 *  progressPoints, progressUnitName, progressUnitIcon. */
export const MetaGameProgressForm: FC<{
  reward: MetaGameProgressReward
  errors: RewardErrors | undefined
  onChange: (next: MetaGameProgressReward) => void
  onRemove: () => void
}> = ({ reward, errors, onChange, onRemove }) => {
  const hasError =
    hasMessage(errors?.gameType) ||
    hasMessage(errors?.templateCode) ||
    hasMessage(errors?.progressPoints) ||
    hasMessage(errors?.progressUnitName) ||
    hasMessage(errors?.progressUnitIcon)
  const summaryText = [reward.gameType, reward.templateCode, reward.progressPoints]
    .filter((v) => v.length > 0)
    .join(' · ')
  const summaryError = errors?.gameType ?? errors?.templateCode ?? errors?.progressPoints
  return (
    <FormCard
      type='meta_game_progress_points'
      summary={fieldSummary(summaryText, summaryError)}
      hasError={hasError}
      onRemove={onRemove}
      defaultOpen={
        reward.gameType.length === 0 || reward.templateCode.length === 0 || reward.progressPoints.length === 0
      }
    >
      <div className={styles.fieldsRow}>
        <InlineField label='Game type' error={errors?.gameType}>
          <Input
            data-testid='reward-meta-game-type'
            value={reward.gameType}
            error={errors?.gameType}
            onChange={(e) => onChange({ ...reward, gameType: e.target.value })}
          />
        </InlineField>
        <InlineField label='Template code' error={errors?.templateCode}>
          <Input
            data-testid='reward-meta-game-template-code'
            value={reward.templateCode}
            error={errors?.templateCode}
            onChange={(e) => onChange({ ...reward, templateCode: e.target.value })}
          />
        </InlineField>
        <InlineField label='Progress points' error={errors?.progressPoints}>
          <Input
            data-testid='reward-meta-game-progress-points'
            value={reward.progressPoints}
            inputMode='numeric'
            error={errors?.progressPoints}
            onChange={(e) => onChange({ ...reward, progressPoints: e.target.value })}
          />
        </InlineField>
        <InlineField label='Unit name' error={errors?.progressUnitName}>
          <Input
            data-testid='reward-meta-game-progress-unit-name'
            value={reward.progressUnitName}
            error={errors?.progressUnitName}
            onChange={(e) => onChange({ ...reward, progressUnitName: e.target.value })}
          />
        </InlineField>
        <InlineField label='Unit icon URL' error={errors?.progressUnitIcon}>
          <Input
            data-testid='reward-meta-game-progress-unit-icon'
            value={reward.progressUnitIcon}
            error={errors?.progressUnitIcon}
            onChange={(e) => onChange({ ...reward, progressUnitIcon: e.target.value })}
          />
        </InlineField>
      </div>
    </FormCard>
  )
}
