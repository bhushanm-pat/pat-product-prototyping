import { getRewardAvatarOptions } from '@/shared/gamification/avatarCatalog'
import { SHARED_AVATAR_FRAME_OPTIONS, isSharedAvatarFrameId } from '@/shared/gamification/achievements'
import {
  getCardPackOptions,
  getDefaultPackType,
  isPackType,
  type PackType,
} from '@/shared/gamification/cardCollections'
import type { AvatarFrameRewardId, FreeSpinBase, FreeSpinFallback, Reward, RewardType } from './types'

type RewardForType<T extends RewardType> = Extract<Reward, { type: T }>

/** Avatar-frame options exposed by the reward picker. */
export const AVATAR_FRAME_REWARD_OPTIONS: readonly { value: AvatarFrameRewardId; label: string }[] =
  SHARED_AVATAR_FRAME_OPTIONS

/** Avatar options exposed by the reward picker. */
export const AVATAR_REWARD_OPTIONS: readonly { value: string; label: string }[] = getRewardAvatarOptions()

const DEFAULT_AVATAR_REWARD_ID = AVATAR_REWARD_OPTIONS[0]?.value ?? ''

/** Card-pack reward options exposed by the reward picker. */
export const CARD_PACK_REWARD_OPTIONS: readonly { value: PackType; label: string }[] = getCardPackOptions()

const DEFAULT_CARD_PACK_REWARD_TYPE = getDefaultPackType()

/** Per-type defaults used when the picker toggles a type on. */
export function blankReward<T extends RewardType>(type: T, rank: number): RewardForType<T>
/** Per-type defaults used when the picker toggles a type on. */
export function blankReward(type: RewardType, rank: number): Reward {
  const base = { rewardCode: null, name: null, rank } as const
  switch (type) {
    case 'gc_coin':
      return { ...base, type, gcAmount: '' }
    case 'sc_coin':
      // Prod default: SCFormScBonus checkbox value="" -> false. Mirror that.
      return { ...base, type, scAmount: '', scBonus: false }
    case 'free_spin':
      return { ...base, type, ...blankFsPayload(), fallbacks: [] }
    case 'xp_variant':
      return { ...base, type, variantCode: '', xpAmount: '' }
    case 'purchase_offer':
      return { ...base, type, offerCode: '', discount: null }
    case 'random_reward':
      return { ...base, type, randomRewardTemplateCode: '' }
    case 'cross_brand':
      return { ...base, type, linkedBrand: '', linkedCode: '' }
    case 'third_party':
      return { ...base, type, thirdPartyRewardCode: '' }
    case 'collectible_pack':
      return { ...base, type, packType: DEFAULT_CARD_PACK_REWARD_TYPE }
    case 'avatar_frame':
      return { ...base, type, frameId: 'finisher' }
    case 'avatar':
      return { ...base, type, avatarId: DEFAULT_AVATAR_REWARD_ID }
    case 'meta_game_progress_points':
      return {
        ...base,
        type,
        gameType: '',
        templateCode: '',
        progressPoints: '',
        progressUnitName: '',
        progressUnitIcon: '',
      }
    case 'gc_sc_coin_bundle':
      return { ...base, type, gcAmount: '', scAmount: '' }
    case 'card_reward':
      return { ...base, type }
    case 'card':
      return { ...base, type }
    case 'game_credit':
      return { ...base, type, bonusCode: '' }
    case 'usd':
      return { ...base, type, amount: '' }
    case 'bonus_deposit':
      return { ...base, type, passthrough: {} }
    case 'no_win':
      return { ...base, type }
  }
}

/** Defaults for a new FS fallback entry. */
export function blankFallback(): FreeSpinFallback {
  return { type: 'free_spin', ...blankFsPayload() }
}

/** Coerce a raw avatar-frame id into a known option id. */
export function coerceAvatarFrameId(raw: unknown): AvatarFrameRewardId {
  return isSharedAvatarFrameId(raw) ? raw : 'finisher'
}

/** Coerce a raw avatar id into a known option id. */
export function coerceAvatarRewardId(raw: unknown): string {
  return AVATAR_REWARD_OPTIONS.some((option) => option.value === raw) ? String(raw) : DEFAULT_AVATAR_REWARD_ID
}

/** Coerce a raw card-pack type into a known pack option id. */
export function coerceCardPackRewardType(raw: unknown): PackType {
  return isPackType(raw) ? raw : DEFAULT_CARD_PACK_REWARD_TYPE
}

/** Default free-spin payload used by `blankReward` and `blankFallback`. */
function blankFsPayload(): FreeSpinBase {
  // Prod parity: FSFormBetLevelInput defaults to value="1"
  // (RewardItemsModuleShin/src/RewardsItemsContainer.rsx).
  return {
    count: 1,
    gameCode: '',
    supplierCode: null,
    bonusCodePrefix: null,
    betValue: '',
    betLevel: 1,
  }
}
