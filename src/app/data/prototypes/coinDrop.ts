/**
 * Coin Drop (Manual Reward) — mock data layer.
 *
 * Mirrors the production "coins_drop" flow (docs/features/coin-drop.md):
 * an external system (Bloomreach CRM) or an admin (Retool) grants GC/SC to a
 * player, the player sees a claimable notification in the Inbox, and claiming
 * credits the wallet. The mock keeps the same shape — grant events carry an
 * idempotency code, surface as `coins_drop` inbox notifications, and pay out
 * only when the player claims.
 */

import type { BrandId } from '@/app/brands/_types'
import { isPrototypeTargetBrand } from '@/app/data/prototypes/targetBrands'

/** Who issued the grant — mirrors production `ADMIN_GRANT` / `BLOOMREACH_GRANT`. */
export type CoinDropSource = 'crm' | 'admin'

/** A grantable Coin Drop reward definition (mock reward-catalog entry). */
export interface CoinDropPreset {
  id: string
  /** Demo-control label shown in the Prototype Lab. */
  label: string
  gc: number
  sc: number
  source: CoinDropSource
}

/** Mock reward catalog used by the Prototype Lab grant controls. */
export const COIN_DROP_PRESETS: ReadonlyArray<CoinDropPreset> = [
  { id: 'crm-gc', label: 'CRM: 50,000 GC', gc: 50_000, sc: 0, source: 'crm' },
  { id: 'crm-combo', label: 'CRM: 25,000 GC + 5 SC', gc: 25_000, sc: 5, source: 'crm' },
  { id: 'admin-sc', label: 'Admin: 10 SC goodwill', gc: 0, sc: 10, source: 'admin' },
]

const COIN_DROP_IMAGES: Partial<Record<BrandId, string>> = {
  jackpota: '/assets/images/jackpota/currencies/gc/coin-single.svg',
  ace: '/assets/images/ace/currencies/gc/coin-single.svg',
  spindoo: '/assets/images/spindoo/currencies/gc/coin-single.svg',
  megabonanza: '/assets/images/megabonanza/daily-login/coins-hero.webp',
}

/**
 * Returns the brand-owned inbox icon for a Coin Drop notification.
 *
 * @param brandId - Brand the drop was granted on.
 * @returns Public asset path for the notification icon.
 */
export function getCoinDropImage(brandId: BrandId): string {
  return COIN_DROP_IMAGES[brandId] ?? '/assets/images/shop-new/coin-stack-small-ai.webp'
}

/**
 * Returns whether Coin Drop runs on a brand (the four prototype target
 * brands; PlayFame stays baseline).
 *
 * @param brandId - Brand to test.
 * @returns `true` when the brand receives Coin Drop grants.
 */
export function isCoinDropSupported(brandId: BrandId): boolean {
  return isPrototypeTargetBrand(brandId)
}

/**
 * Formats the reward amounts of a drop, e.g. `'25,000 GC + 5 SC'`.
 *
 * @param gc - Gold Coin amount (0 to omit).
 * @param sc - Free SC amount (0 to omit).
 * @returns Human-readable amount string.
 * @example formatCoinDropAmounts(50_000, 0) // '50,000 GC'
 */
export function formatCoinDropAmounts(gc: number, sc: number): string {
  const parts: string[] = []
  if (gc > 0) parts.push(`${gc.toLocaleString()} GC`)
  if (sc > 0) parts.push(`${sc.toLocaleString()} SC`)
  return parts.join(' + ')
}
