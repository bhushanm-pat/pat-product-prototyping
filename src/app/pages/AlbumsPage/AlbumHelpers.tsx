/**
 * Album Helpers
 *
 * Helper components and utilities for the AlbumsPage.
 * Extracted to keep the main page component under the line limit.
 */

import { m as MotionEl } from 'motion/react'
import { Button, Modal, Text } from '@/app/components/ui'
import { getPackDefinition } from '@/app/stores/cards/useCardPackStore'
import type { PackItem } from '@/app/stores/cards/useCardPackStore'
import { CARD_PACK_VALUE_ORDER } from '@/shared/gamification/cardCollections'
import './AlbumHelpers.css'

/**
 * Counts unclaimed sets that are exactly one card short of completion.
 *
 * @param sets - Per-set ownership progress for the active album.
 * @param claimedSets - Set ids whose rewards were already claimed.
 * @returns Number of sets one card away.
 */
export function countOneAwaySets(
  sets: ReadonlyArray<{ setId: string; owned: number; total: number }>,
  claimedSets: ReadonlySet<string>,
): number {
  return sets.filter((set) => set.total - set.owned === 1 && !claimedSets.has(set.setId)).length
}

/**
 * Provides the get Most Valuable Pack runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function getMostValuablePack(queue: PackItem[]): PackItem | null {
  if (queue.length === 0) return null
  let best = queue[0]
  if (!best) return null
  let bestIdx = CARD_PACK_VALUE_ORDER.indexOf(best.packType)
  for (let i = 1; i < queue.length; i++) {
    const item = queue[i]
    if (!item) continue
    const idx = CARD_PACK_VALUE_ORDER.indexOf(item.packType)
    if (idx < bestIdx) {
      best = item
      bestIdx = idx
    }
  }
  return best
}

/* ═══════════════════════════════════════════════════
   PACK INDICATOR — banner icon showing most valuable pending pack
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Pack Indicator mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PackIndicator({ queue, onOpen }: { queue: PackItem[]; onOpen: () => void }) {
  const best = getMostValuablePack(queue)
  if (!best) return null

  const def = getPackDefinition(best.packType)
  const count = queue.length

  return (
    <MotionEl.button
      data-testid='album-helpers-open'
      type='button'
      onClick={onOpen}
      className='pf-album-pack-indicator'
      animate={{
        translateY: [0, 0, -10, -14, -10, 0, 0, 0],
        scaleY: [1, 0.85, 1.08, 1, 0.96, 0.9, 0.96, 1],
        scaleX: [1, 1.1, 0.93, 1, 1.02, 1.06, 1.02, 1],
        rotate: [10, 10, 13, 8, 7, 11, 10, 10],
      }}
      transition={{
        duration: 0.8,
        ease: 'easeInOut',
        times: [0, 0.2, 0.4, 0.5, 0.6, 0.8, 0.9, 1],
        repeat: Infinity,
        repeatDelay: 3,
      }}
    >
      {/* Tight glow behind the pack — elliptical, hugging the pack shape */}
      <div className='pf-album-pack-indicator__glow' />

      <img
        src={def.image}
        alt={`${String(count)} pack${count > 1 ? 's' : ''} available`}
        className='pf-album-pack-indicator__img'
        draggable={false}
      />

      {count > 1 && <span className='pf-album-pack-indicator__count'>{count}</span>}
    </MotionEl.button>
  )
}

/* ═══════════════════════════════════════════════════
   TIME HELPERS
   ═══════════════════════════════════════════════════ */

/**
 * Provides the get Time Left runtime helper.
 *
 * @param endDate - ISO deadline string for the album.
 * @param now - Reference clock as a `Date` or epoch milliseconds; accepting a
 *   number lets callers pass a ticking timestamp without constructing a `Date`
 *   during render (keeps components pure).
 * @returns Value used by the mock casino runtime.
 */
export function getTimeLeft(endDate: string, now: Date | number = Date.now()): string {
  const end = new Date(endDate)
  const nowMs = typeof now === 'number' ? now : now.getTime()
  const diffMs = end.getTime() - nowMs
  if (diffMs <= 0) return 'Expired'
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  return `${String(days)}d ${String(hours)}h`
}

/* ═══════════════════════════════════════════════════
   INFO MODAL
   ═══════════════════════════════════════════════════ */

const INFO_ITEMS = [
  'Earn card packs by completing questlines and chain offers.',
  'Purchase packages in the store that include card packs.',
  'Open packs to receive random cards from the album sets.',
  'Got duplicates? Recycle them for Stars!',
  'Spend Stars in the exchange to get more card packs.',
  'Collect all cards in every set to complete the album.',
  'Complete the album before time runs out to win the rewards!',
]

/**
 * Renders the Album Info Modal mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function AlbumInfoModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size='sm' showCloseButton opaqueBackdrop>
      <Modal.Content className='p-5'>
        <Modal.Header>
          <Text variant='h5'>How It Works</Text>
        </Modal.Header>

        <div className='mt-4 space-y-3'>
          {INFO_ITEMS.map((item, i) => (
            <div key={item} className='flex items-start gap-3'>
              <span className='pf-album-info__step-num flex shrink-0 items-center justify-center rounded-full text-xs font-bold'>
                {i + 1}
              </span>
              <p className='pf-album-info__step-text text-sm leading-snug'>{item}</p>
            </div>
          ))}
        </div>

        <Button
          data-testid='album-card-close'
          variant='action'
          type='button'
          onClick={onClose}
          className='pf-album-info__got-it mt-5 w-full rounded-full py-3 text-sm font-bold'
        >
          Got it!
        </Button>
      </Modal.Content>
    </Modal>
  )
}
