/**
 * Chain Offer Configuration Validation
 *
 * Validates chain offer configuration before starting a simulation.
 */

import type { ChainOfferConfig, ValidationResult } from '../types'
import { MIN_ITEMS, MAX_ITEMS, MIN_ITEMS_MULTIOPTIONAL } from '../constants'
import { hasEnabledReward, isPositiveFiniteNumber } from '@/app/simulator-shared'

function validateItemCount(config: ChainOfferConfig, errors: string[]): void {
  if (config.items.length > MAX_ITEMS) {
    errors.push(`Maximum ${String(MAX_ITEMS)} items allowed`)
  }

  if (config.offerType === 'MULTIOPTIONAL') {
    validateMultioptionalItems(config, errors)
    return
  }

  if (config.items.length < MIN_ITEMS) {
    errors.push(`At least ${String(MIN_ITEMS)} item is required`)
  }
}

function validateMultioptionalItems(config: ChainOfferConfig, errors: string[]): void {
  if (config.items.length < MIN_ITEMS_MULTIOPTIONAL) {
    errors.push(`Multioptional offers require at least ${String(MIN_ITEMS_MULTIOPTIONAL)} items`)
  }

  if (config.items.some((item) => item.type === 'FREE')) {
    errors.push('Multioptional offers cannot have FREE items')
  }
}

function validateItem(config: ChainOfferConfig['items'][number], index: number, errors: string[]): void {
  if (config.type === 'PURCHASE' && !isPositiveFiniteNumber(config.price)) {
    errors.push(`Item ${String(index + 1)}: PURCHASE items must have a price > 0`)
  }

  if (!hasEnabledReward(config.rewards)) {
    errors.push(`Item ${String(index + 1)}: At least one reward type should be selected`)
  }
}

/**
 * Validates a chain offer configuration.
 *
 * Rules:
 * - Chain Offer: 1+ items, mixed FREE/PURCHASE allowed
 * - Multioptional: 2+ items, ALL must be PURCHASE type
 * - PURCHASE items must have a price > 0
 */
export function validateConfig(config: ChainOfferConfig): ValidationResult {
  const errors: string[] = []

  if (config.items.length === 0) {
    errors.push('At least one item is required')
    return { success: false, errors }
  }

  validateItemCount(config, errors)
  config.items.forEach((item, index) => {
    validateItem(item, index, errors)
  })

  if (!isPositiveFiniteNumber(config.durationMinutes)) {
    errors.push('Duration must be greater than 0')
  }

  return {
    success: errors.length === 0,
    errors,
  }
}

/**
 * Checks if the config is for a multioptional offer
 */
export function isMultioptionalOffer(config: ChainOfferConfig): boolean {
  return config.offerType === 'MULTIOPTIONAL'
}
