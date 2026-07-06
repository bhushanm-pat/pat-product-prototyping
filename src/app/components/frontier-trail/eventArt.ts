import type { AlbumPromoType } from '@/shared/gamification/albumPromos'

/** Town Event banner art per promo type, shared by every event surface. */
export const EVENT_ART: Record<AlbumPromoType, string> = {
  'pack-boom': '/assets/images/albums/frontier/events/boom.webp',
  'double-stars': '/assets/images/albums/frontier/events/stars.webp',
  'spotlight-set': '/assets/images/albums/frontier/events/spotlight.webp',
  'bonus-meter': '/assets/images/albums/frontier/events/meter.webp',
}
