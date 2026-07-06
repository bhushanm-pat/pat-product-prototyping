import type { BadgeModel } from '@/backoffice/components/ui/Badge'
import type { AvatarSetConfig } from '@/shared/gamification/avatarCatalog'

export type AvatarPackAvailabilityBadge = BadgeModel

type AvatarPackAvailabilityInput = Pick<AvatarSetConfig, 'availableFrom' | 'status'>

/**
 * Formats an ISO datetime for the avatar pack list, or a dash when unset.
 */
export function formatAvatarPackAvailableFrom(iso: string): string {
  if (iso === '') return '—'

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

/**
 * Returns the avatar pack lifecycle badge model for the backoffice list.
 */
export function getAvatarPackAvailabilityBadge(
  pack: AvatarPackAvailabilityInput,
  now: number,
): AvatarPackAvailabilityBadge {
  if (pack.status === 'retired') return { label: 'Retired', variant: 'destructive' }
  if (pack.status === 'draft' || pack.status === 'needs_asset') return { label: 'Draft', variant: 'secondary' }

  const isLive = pack.availableFrom !== '' && new Date(pack.availableFrom).getTime() <= now

  return isLive ? { label: 'Live', variant: 'success' } : { label: 'Scheduled', variant: 'secondary' }
}
