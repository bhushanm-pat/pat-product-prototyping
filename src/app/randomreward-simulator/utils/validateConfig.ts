/**
 * Random Reward Configuration Validation
 *
 * Validates random reward configurations before creating active rewards.
 */

import type { RandomRewardConfig, PrizeConfig, ValidationResult } from '../types'
import { MIN_DURATION_MINUTES, MAX_DURATION_MINUTES, MIN_PRIZES, MAX_PRIZES } from '../constants'
import {
  AVATAR_FRAME_REWARD_IDS,
  isOptionalPercentWeight,
  isPositiveFiniteInteger,
  isPositiveFiniteNumber,
  isPositivePercent,
} from '@/app/simulator-shared'
import { findAvatarCatalogEntry } from '@/shared/gamification/avatarCatalog'
import { isPackType } from '@/shared/gamification/cardCollections'

const VALID_PRIZE_TYPES = [
  'GC',
  'SC',
  'FREE_SPINS',
  'XP',
  'PURCHASE_OFFER',
  'NO_WIN',
  'COLLECTIBLE_PACK',
  'AVATAR_FRAME',
  'AVATAR',
]
const AMOUNT_PRIZE_TYPES = ['GC', 'SC', 'XP']
const VALID_FRAME_IDS = new Set<string>(AVATAR_FRAME_REWARD_IDS)

function pushIf(errors: string[], condition: boolean, message: string): void {
  if (condition) errors.push(message)
}

/**
 * Validates a prize configuration
 */
function validatePrize(prize: PrizeConfig, index: number): string[] {
  const errors: string[] = []
  const prizeNum = index + 1

  pushIf(errors, !VALID_PRIZE_TYPES.includes(prize.type), `Prize ${String(prizeNum)}: Invalid type "${prize.type}"`)
  pushIf(
    errors,
    AMOUNT_PRIZE_TYPES.includes(prize.type) && !isPositiveFiniteNumber(prize.amount),
    `Prize ${String(prizeNum)}: ${prize.type} requires a positive amount`,
  )
  pushIf(
    errors,
    prize.type === 'FREE_SPINS' && !isPositiveFiniteInteger(prize.freeSpinsCount),
    `Prize ${String(prizeNum)}: FREE_SPINS requires a positive integer freeSpinsCount`,
  )
  pushIf(
    errors,
    prize.type === 'PURCHASE_OFFER' && !isPositivePercent(prize.discount),
    `Prize ${String(prizeNum)}: PURCHASE_OFFER requires a discount between 1-100`,
  )
  pushIf(
    errors,
    prize.type === 'COLLECTIBLE_PACK' && !isPackType(prize.packType),
    `Prize ${String(prizeNum)}: COLLECTIBLE_PACK requires a valid packType`,
  )
  pushIf(
    errors,
    prize.type === 'AVATAR_FRAME' && !VALID_FRAME_IDS.has(prize.frameId ?? ''),
    `Prize ${String(prizeNum)}: AVATAR_FRAME requires a valid frameId`,
  )
  pushIf(
    errors,
    prize.type === 'AVATAR' && findAvatarCatalogEntry(prize.avatarId ?? '') === null,
    `Prize ${String(prizeNum)}: AVATAR requires a valid avatarId`,
  )
  pushIf(errors, !isOptionalPercentWeight(prize.weight), `Prize ${String(prizeNum)}: Weight must be between 0 and 100`)

  return errors
}

function validateTheme(config: RandomRewardConfig, errors: string[]): void {
  const validThemes = ['default', 'loyalty_wheel', 'playfame_birthday', 'figma_wheel']
  if (!validThemes.includes(config.theme)) {
    errors.push(`Invalid theme: "${config.theme}". Must be one of: ${validThemes.join(', ')}`)
  }
}

function validateName(config: RandomRewardConfig, errors: string[]): void {
  if (!config.name || config.name.trim().length === 0) {
    errors.push('Name is required')
  } else if (config.name.length > 100) {
    errors.push('Name must be 100 characters or less')
  }
}

function validateDuration(config: RandomRewardConfig, errors: string[]): void {
  if (!Number.isFinite(config.durationMinutes)) {
    errors.push('Duration must be a finite number')
  } else if (config.durationMinutes < MIN_DURATION_MINUTES) {
    errors.push(`Duration must be at least ${String(MIN_DURATION_MINUTES)} minute(s)`)
  } else if (config.durationMinutes > MAX_DURATION_MINUTES) {
    errors.push(`Duration must be at most ${String(MAX_DURATION_MINUTES)} minutes`)
  }
}

function validateAnimationTiming(config: RandomRewardConfig, errors: string[]): void {
  if (config.spinDurationMs !== undefined && !isPositiveFiniteNumber(config.spinDurationMs)) {
    errors.push('Spin duration must be a positive finite number')
  }

  if (config.revealDelayMs !== undefined && !isPositiveFiniteNumber(config.revealDelayMs)) {
    errors.push('Reveal delay must be a positive finite number')
  }
}

function validatePrizes(config: RandomRewardConfig, errors: string[]): void {
  if (config.prizes.length < MIN_PRIZES) {
    errors.push(`At least ${String(MIN_PRIZES)} prize(s) required`)
  } else if (config.prizes.length > MAX_PRIZES) {
    errors.push(`Maximum ${String(MAX_PRIZES)} prizes allowed`)
  } else {
    config.prizes.forEach((prize, index) => {
      errors.push(...validatePrize(prize, index))
    })
  }
}

function validateDescription(config: RandomRewardConfig, errors: string[]): void {
  if (config.description && config.description.length > 500) {
    errors.push('Description must be 500 characters or less')
  }
}

/**
 * Validates a complete random reward configuration
 */
export function validateConfig(config: RandomRewardConfig): ValidationResult {
  const errors: string[] = []

  validateTheme(config, errors)
  validateName(config, errors)
  validateDuration(config, errors)
  validateAnimationTiming(config, errors)
  validatePrizes(config, errors)
  validateDescription(config, errors)

  return {
    success: errors.length === 0,
    errors,
  }
}

/**
 * Checks if a random reward configuration is valid
 */
export function isValidConfig(config: RandomRewardConfig): boolean {
  return validateConfig(config).success
}
