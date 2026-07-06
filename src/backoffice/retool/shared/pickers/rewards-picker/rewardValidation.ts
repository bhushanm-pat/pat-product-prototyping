import { isHttpsUrl } from '@/backoffice/retool/shared/validation'
import { findAvatarCatalogEntry } from '@/shared/gamification/avatarCatalog'
import { isPackType } from '@/shared/gamification/cardCollections'
import {
  AVATAR_FRAME_REWARD_OPTIONS,
  type AvatarFrameReward,
  type AvatarReward,
  type CollectiblePackReward,
  type CrossBrandReward,
  type FreeSpinBase,
  type FreeSpinFallback,
  type FreeSpinReward,
  type GcCoinReward,
  type MetaGameProgressReward,
  type PurchaseOfferReward,
  type RandomRewardReward,
  type Reward,
  type ScCoinReward,
  type ThirdPartyReward,
  type XpVariantReward,
} from './types'
import type { RewardErrors, RewardListValidationConfig } from './validationTypes'

const DECIMAL_RE = /^\d+(\.\d+)?$/
const INTEGER_RE = /^\d+$/
const BONUS_PREFIX_RE = /^[A-Za-z0-9]+$/
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{12}$/i

const XP_MAX = 2_147_483_647
const DISCOUNT_MAX = 1000
const COUNT_MAX = 1000
const BET_VALUE_MAX = 10
const CROSS_BRAND_MAX_LEN = 255
const REWARD_CODE_MAX_LEN = 255
const META_GAME_TEXT_MAX_LEN = 256
const DEFAULT_CONDITIONAL_ALLOWED_BRANDS = ['jokio'] as const

/** Suppliers that accept `betValue = 0`, normalized to lower-case. */
const ZERO_BET_SUPPLIERS: ReadonlySet<string> = new Set(['bgaming', 'netgaming'])

/** Validate one reward. */
export function validateReward(reward: Reward, config: RewardListValidationConfig): RewardErrors {
  switch (reward.type) {
    case 'gc_coin':
      return validateGcCoin(reward, config.gcMax)
    case 'sc_coin':
      return validateScCoin(reward, config.scMax)
    case 'free_spin':
      return validateFreeSpin(reward)
    case 'xp_variant':
      return validateXpVariant(reward)
    case 'purchase_offer':
      return validatePurchaseOffer(reward)
    case 'random_reward':
      return validateRandomReward(reward)
    case 'cross_brand':
      return validateCrossBrand(reward)
    case 'third_party':
      return validateThirdParty(reward)
    case 'collectible_pack':
      return validateCollectiblePack(reward)
    case 'avatar_frame':
      return validateAvatarFrame(reward)
    case 'avatar':
      return validateAvatar(reward)
    case 'meta_game_progress_points':
      return validateMetaGameProgress(reward)
    case 'gc_sc_coin_bundle':
      return {}
    case 'card_reward':
    case 'card':
      return validateCardReward(reward)
    case 'game_credit':
      return validateGameCredit(reward, config)
    case 'usd':
      return validateUsd(reward, config)
    case 'bonus_deposit':
    case 'no_win':
      return {}
  }
}

/** True when a RewardErrors object has any populated string or non-empty Map. */
export function hasRewardErrors(errors: RewardErrors): boolean {
  for (const key of Object.keys(errors) as (keyof RewardErrors)[]) {
    const value = errors[key]
    if (value === undefined) continue
    if (value instanceof Map) {
      if (value.size > 0) return true
    } else if (typeof value === 'string' && value.length > 0) {
      return true
    }
  }
  return false
}

function validateCollectiblePack(reward: CollectiblePackReward): RewardErrors {
  return isPackType(reward.packType) ? {} : { packType: 'Card pack is required.' }
}

function validateAvatarFrame(reward: AvatarFrameReward): RewardErrors {
  return AVATAR_FRAME_REWARD_OPTIONS.some((option) => option.value === reward.frameId)
    ? {}
    : { frameId: 'Avatar frame is required.' }
}

function validateAvatar(reward: AvatarReward): RewardErrors {
  return findAvatarCatalogEntry(reward.avatarId) !== null ? {} : { avatarId: 'Avatar is required.' }
}

function validateCardReward(reward: Extract<Reward, { type: 'card' | 'card_reward' }>): RewardErrors {
  return reward.rewardCode !== null && reward.rewardCode.length > 0
    ? {}
    : { rewardCode: 'Card reward code is required.' }
}

function validateGameCredit(
  reward: Extract<Reward, { type: 'game_credit' }>,
  config: RewardListValidationConfig,
): RewardErrors {
  const brand = validateConditionalBrand(config, config.gameCreditAllowedBrands, 'Game Credit')
  if (brand !== undefined) return { bonusCode: brand }
  const code = validateRequiredMax(reward.bonusCode, 'Bonus code', REWARD_CODE_MAX_LEN)
  if (code !== undefined) return { bonusCode: code }
  if (!UUID_RE.test(reward.bonusCode)) {
    return { bonusCode: 'Bonus code must be a valid UUID.' }
  }
  return {}
}

function validateUsd(reward: Extract<Reward, { type: 'usd' }>, config: RewardListValidationConfig): RewardErrors {
  const brand = validateConditionalBrand(config, config.usdAllowedBrands, 'USD')
  if (brand !== undefined) return { amount: brand }
  const error = validateDecimalString(reward.amount, 'USD amount', 0.1, XP_MAX)
  return error !== undefined ? { amount: error } : {}
}

function validateGcCoin(reward: GcCoinReward, max: number): RewardErrors {
  const error = validateIntegerString(reward.gcAmount, 'GC amount', 1, max)
  return error !== undefined ? { gcAmount: error } : {}
}

function validateScCoin(reward: ScCoinReward, max: number): RewardErrors {
  const error = validateDecimalString(reward.scAmount, 'SC amount', 0.1, max)
  return error !== undefined ? { scAmount: error } : {}
}

function validateFreeSpin(reward: FreeSpinReward): RewardErrors {
  const errors: RewardErrors = { ...validateFreeSpinPayload(reward) }
  if (reward.fallbacks.length > 2) {
    errors.count = errors.count ?? 'Only 2 fallbacks allowed.'
  }
  const fallbackErrors = new Map<number, RewardErrors>()
  reward.fallbacks.forEach((fallback, index) => {
    const error = validateFallback(fallback)
    if (hasRewardErrors(error)) fallbackErrors.set(index, error)
  })
  if (fallbackErrors.size > 0) errors.fallbacks = fallbackErrors
  return errors
}

function validateFallback(fallback: FreeSpinFallback): RewardErrors {
  return validateFreeSpinPayload(fallback)
}

function validateFreeSpinPayload(payload: FreeSpinBase): RewardErrors {
  const errors: RewardErrors = {}
  if (!Number.isInteger(payload.count) || payload.count < 1 || payload.count > COUNT_MAX) {
    errors.count = `Count must be an integer 1–${String(COUNT_MAX)}.`
  }
  if (payload.gameCode.length === 0) errors.gameCode = 'Game is required.'
  const prefix = payload.bonusCodePrefix ?? ''
  if (prefix.length === 0) {
    errors.bonusCodePrefix = 'Bonus code prefix is required.'
  } else if (!BONUS_PREFIX_RE.test(prefix) || prefix.length > 10) {
    errors.bonusCodePrefix = 'Prefix must be 1-10 characters using only A-Z, a-z, and 0-9.'
  }
  const betError = validateBetValue(payload.betValue, payload.supplierCode)
  if (betError !== undefined) errors.betValue = betError
  const betLevelError = validateBetLevel(payload.betLevel)
  if (betLevelError !== undefined) errors.betLevel = betLevelError
  return errors
}

function validateBetValue(value: string, supplierCode: string | null): string | undefined {
  if (value.length === 0) return 'Bet value is required.'
  if (!DECIMAL_RE.test(value)) return 'Bet value must be a decimal number.'
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > BET_VALUE_MAX) {
    return `Bet value must be 0–${String(BET_VALUE_MAX)}.`
  }
  if (parsed === 0 && (supplierCode === null || !ZERO_BET_SUPPLIERS.has(supplierCode.toLowerCase()))) {
    return 'Bet value cannot be 0 for providers other than Bgaming or Netgaming.'
  }
  return undefined
}

function validateBetLevel(value: number | null): string | undefined {
  if (value === null || !Number.isInteger(value) || value < 1) {
    return 'Bet level must be an integer of at least 1.'
  }
  return undefined
}

function validateXpVariant(reward: XpVariantReward): RewardErrors {
  const errors: RewardErrors = {}
  if (reward.variantCode.length === 0) errors.variantCode = 'Variant is required.'
  else if (!UUID_RE.test(reward.variantCode)) errors.variantCode = 'Variant code must be a valid UUID.'
  const xp = validateIntegerString(reward.xpAmount, 'XP amount', 1, XP_MAX)
  if (xp !== undefined) errors.xpAmount = xp
  return errors
}

function validatePurchaseOffer(reward: PurchaseOfferReward): RewardErrors {
  const errors: RewardErrors = {}
  if (reward.offerCode.length === 0) errors.offerCode = 'Offer is required.'
  if (reward.discount !== null) {
    if (!Number.isInteger(reward.discount) || reward.discount < 1 || reward.discount > DISCOUNT_MAX) {
      errors.discount = `Discount must be an integer 1–${String(DISCOUNT_MAX)} or empty.`
    }
  }
  return errors
}

function validateRandomReward(reward: RandomRewardReward): RewardErrors {
  const code = validateRequiredMax(reward.randomRewardTemplateCode, 'Template', REWARD_CODE_MAX_LEN)
  return code !== undefined ? { randomRewardTemplateCode: code } : {}
}

function validateCrossBrand(reward: CrossBrandReward): RewardErrors {
  const errors: RewardErrors = {}
  const brand = validateRequiredMax(reward.linkedBrand, 'Linked brand', CROSS_BRAND_MAX_LEN)
  if (brand !== undefined) errors.linkedBrand = brand
  const code = validateRequiredMax(reward.linkedCode, 'Linked code', CROSS_BRAND_MAX_LEN)
  if (code !== undefined) errors.linkedCode = code
  return errors
}

function validateThirdParty(reward: ThirdPartyReward): RewardErrors {
  const code = validateRequiredMax(reward.thirdPartyRewardCode, 'Third-party reward code', REWARD_CODE_MAX_LEN)
  return code !== undefined ? { thirdPartyRewardCode: code } : {}
}

function validateMetaGameProgress(reward: MetaGameProgressReward): RewardErrors {
  const errors: RewardErrors = {}
  const gameType = validateRequiredMax(reward.gameType, 'Game type', META_GAME_TEXT_MAX_LEN)
  if (gameType !== undefined) errors.gameType = gameType
  const templateCode = validateRequiredMax(reward.templateCode, 'Template code', META_GAME_TEXT_MAX_LEN)
  if (templateCode !== undefined) errors.templateCode = templateCode
  const points = validateIntegerString(reward.progressPoints, 'Progress points', 1, XP_MAX)
  if (points !== undefined) errors.progressPoints = points
  const unitName = validateRequiredMax(reward.progressUnitName, 'Progress unit name', META_GAME_TEXT_MAX_LEN)
  if (unitName !== undefined) errors.progressUnitName = unitName
  if (reward.progressUnitIcon.trim().length === 0) {
    errors.progressUnitIcon = 'Progress unit icon is required.'
  } else if (!isHttpsUrl(reward.progressUnitIcon)) {
    errors.progressUnitIcon = 'Progress unit icon must start with https://.'
  } else if (reward.progressUnitIcon.length > 2048) {
    errors.progressUnitIcon = 'Progress unit icon must be at most 2048 characters.'
  }
  return errors
}

function validateConditionalBrand(
  config: RewardListValidationConfig,
  allowed: readonly string[] | undefined,
  label: string,
): string | undefined {
  const brand = config.brandName
  if (brand === undefined || brand.length === 0) return undefined
  const allowedBrands = allowed ?? DEFAULT_CONDITIONAL_ALLOWED_BRANDS
  const ok = allowedBrands.some((allowedBrand) => allowedBrand.toLowerCase() === brand.toLowerCase())
  return ok ? undefined : `${label} reward type is only available for brands ${allowedBrands.join(', ')}.`
}

function validateRequiredMax(value: string, label: string, max: number): string | undefined {
  if (value.trim().length === 0) return `${label} is required.`
  if (value.length > max) return `${label} must be at most ${String(max)} characters.`
  return undefined
}

function validateDecimalString(value: string, label: string, min: number, max: number): string | undefined {
  if (value.length === 0) return `${label} is required.`
  if (!DECIMAL_RE.test(value)) return `${label} must be a decimal number.`
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return `${label} must be ${String(min)}–${String(max)}.`
  }
  return undefined
}

function validateIntegerString(value: string, label: string, min: number, max: number): string | undefined {
  if (value.length === 0) return `${label} is required.`
  if (!DECIMAL_RE.test(value)) return `${label} must be a number.`
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
    if (!INTEGER_RE.test(value)) return `${label} must be a whole number.`
  }
  if (parsed < min || parsed > max) {
    return `${label} must be ${String(min)}–${String(max)}.`
  }
  return undefined
}
