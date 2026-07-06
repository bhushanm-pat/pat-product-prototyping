import type { BrandId } from '@/app/brands'

const MEGABONANZA_DIALOG_ASSET_BASE = '/assets/images/megabonanza/dialogs'

export const MEGABONANZA_DIALOG_ICONS = {
  close: `${MEGABONANZA_DIALOG_ASSET_BASE}/close.svg`,
  info: `${MEGABONANZA_DIALOG_ASSET_BASE}/info.svg`,
} as const

// MEGABONANZA_DIALOG_REWARD_ICONS duplicates keys so varied reward identifiers
// resolve under MEGABONANZA_DIALOG_ASSET_BASE.
const MEGABONANZA_DIALOG_REWARD_ICONS: Record<string, string> = {
  GC: `${MEGABONANZA_DIALOG_ASSET_BASE}/reward-gc.png`,
  gc: `${MEGABONANZA_DIALOG_ASSET_BASE}/reward-gc.png`,
  SC: `${MEGABONANZA_DIALOG_ASSET_BASE}/reward-sc.png`,
  sc: `${MEGABONANZA_DIALOG_ASSET_BASE}/reward-sc.png`,
  FS: `${MEGABONANZA_DIALOG_ASSET_BASE}/reward-free-spins.png`,
  FREE_SPINS: `${MEGABONANZA_DIALOG_ASSET_BASE}/reward-free-spins.png`,
  free_spin: `${MEGABONANZA_DIALOG_ASSET_BASE}/reward-free-spins.png`,
}

/**
 * Resolves a MegaBonanza popup chrome icon and leaves other brands on their component default.
 */
export function resolveMegaBonanzaDialogIcon(
  brandId: BrandId,
  icon: keyof typeof MEGABONANZA_DIALOG_ICONS,
): string | null {
  if (brandId !== 'megabonanza') return null
  return MEGABONANZA_DIALOG_ICONS[icon]
}

/**
 * Resolves MegaBonanza reward type artwork for popup dialogs.
 */
export function resolveDialogRewardIcon(brandId: BrandId, rewardType: string, fallbackIconUrl: string): string {
  if (brandId !== 'megabonanza') return fallbackIconUrl
  return MEGABONANZA_DIALOG_REWARD_ICONS[rewardType] ?? fallbackIconUrl
}

/**
 * Returns a MegaBonanza reward icon without requiring a fallback.
 */
export function getMegaBonanzaDialogRewardIcon(rewardType: string): string | undefined {
  return MEGABONANZA_DIALOG_REWARD_ICONS[rewardType]
}
