/**
 * Game-type enum for the products vertical. Values must match the
 * CHECK constraint on `core.products.type` and `game_hub.game_products.type`
 * (db/migrations/0007_products.sql) which in turn mirrors prod
 * retool/remote-admin/apps/admin/Products/lib/ProductTypesEnum.js plus
 * `backend/crm/.../GameTypeSpec.java`.
 *
 * Adding a new value here requires (a) a DDL migration to widen the
 * CHECK constraint and (b) updating the seed if a demo example exists.
 */

import { isOneOf } from '@/backoffice/retool/shared/retool'

/** All game-type values the demo schema accepts. */
export const PRODUCT_TYPE_VALUES = [
  'baccarat',
  'baccarat_new',
  'bingo',
  'blackjack',
  'classic_slots',
  'jackpot',
  'live_games',
  'lottery',
  'non-cash',
  'reward',
  'roulette',
  'scratch_card',
  'slots',
  'video_slots',
  'void',
] as const

/** Canonical product-type union. */
export type ProductType = (typeof PRODUCT_TYPE_VALUES)[number]

/** Editor-friendly labels for each enum value. */
export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  baccarat: 'Baccarat',
  baccarat_new: 'Baccarat (new)',
  bingo: 'Bingo',
  blackjack: 'Blackjack',
  classic_slots: 'Classic slots',
  jackpot: 'Jackpot',
  live_games: 'Live games',
  lottery: 'Lottery',
  'non-cash': 'Non-cash',
  reward: 'Reward',
  roulette: 'Roulette',
  scratch_card: 'Scratch card',
  slots: 'Slots',
  video_slots: 'Video slots',
  void: 'Void',
}

/** Pre-built `<Select>` options for the editor. */
export const PRODUCT_TYPE_OPTIONS: ReadonlyArray<{
  value: ProductType
  label: string
}> = PRODUCT_TYPE_VALUES.map((v) => ({
  value: v,
  label: PRODUCT_TYPE_LABELS[v],
}))

/** Type guard — true when the input is one of the accepted enum values. */
export function isProductType(raw: unknown): raw is ProductType {
  return isOneOf(raw, PRODUCT_TYPE_VALUES)
}
