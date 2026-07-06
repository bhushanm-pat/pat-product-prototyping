/**
 * CardPackDialog
 *
 * Full-screen dialog for the card pack opening experience.
 * Two modes:
 *   1. Ready screen — pack preview, "Open" button, visual queue of remaining packs
 *   2. Playing — the card pack opening animation
 *
 * User can close at any time. During ready screen, the pack returns to the queue.
 * During animation, the current pack is consumed.
 */

import { AnimatePresence, m } from 'motion/react'
import { Modal } from '@/app/components/ui/Modal'
import { BrandDialogIcon } from '@/app/components/shared/BrandDialogIcon'
import { CardPackOpen } from '@/app/components/card-pack'
import { playAppSound } from '@/app/audio/appAudioManager'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useActiveAlbum } from '@/app/stores/albums/useAlbumStore'
import {
  getPackDefinition,
  useCardPackActions,
  useCardPackData,
  type PackItem,
} from '@/app/stores/cards/useCardPackStore'
import { albumCodeFromAlbumId, usePromoSchedule } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import { getLivePromos, resolvePromoEffects } from '@/shared/gamification/albumPromos'
import { PackSessionOutro } from './PackSessionOutro'
import './CardPackDialog.css'

function CardPackCloseButton({ testId, onClose }: { testId: string; onClose: () => void }) {
  return (
    <button data-testid={testId} type='button' className='card-pack-dialog__close' onClick={onClose} aria-label='Close'>
      <BrandDialogIcon type='close' size={18} strokeWidth={2.75} />
    </button>
  )
}

function PackQueueRow({ queue }: { queue: PackItem[] }) {
  if (queue.length === 0) return null

  return (
    <div className='card-pack-dialog__queue'>
      <span className='card-pack-dialog__queue-label'>Up next</span>
      <div className='card-pack-dialog__queue-row'>
        <AnimatePresence mode='popLayout'>
          {queue.map((pack, i) => {
            const def = getPackDefinition(pack.packType)
            return (
              <m.div
                key={pack.id}
                className='card-pack-dialog__queue-item'
                layout
                initial={{ opacity: 0, scale: 0.6, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5, y: -10 }}
                transition={{ type: 'spring', stiffness: 400, damping: 25, delay: i * 0.05 }}
              >
                <img src={def.image} alt={def.displayName} className='card-pack-dialog__queue-img' draggable={false} />
              </m.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}

function ReadyScreen({
  activePack,
  previewBonus,
  queue,
  onOpen,
  onClose,
}: {
  activePack: PackItem
  /** Extra cards a live Pack Boom will add when this pack is opened now. */
  previewBonus: number
  queue: PackItem[]
  onOpen: () => void
  onClose: () => void
}) {
  const def = getPackDefinition(activePack.packType)
  const totalCards = activePack.cardCount + previewBonus

  return (
    <div className='card-pack-dialog__ready'>
      <div className='card-pack-dialog__particles' aria-hidden='true'>
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <CardPackCloseButton testId='card-pack-dialog-close' onClose={onClose} />

      <div className='card-pack-dialog__ready-content'>
        {/* Pack preview */}
        <m.div
          className='card-pack-dialog__preview'
          initial={{ scale: 0.7, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        >
          <div className='card-pack-dialog__preview-glow' />
          <m.img
            src={def.image}
            alt={def.displayName}
            className='card-pack-dialog__preview-img'
            draggable={false}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </m.div>

        {/* Pack name */}
        <m.div
          className='card-pack-dialog__pack-name'
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.3 }}
        >
          {def.displayName}
        </m.div>

        {/* Card count subtitle — one source: the pack item plus any live boom */}
        <m.div
          className='card-pack-dialog__pack-subtitle'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.3 }}
        >
          {totalCards} {totalCards === 1 ? 'card' : 'cards'}
          {previewBonus > 0 && <span className='card-pack-dialog__boom-note'> (+{previewBonus} event)</span>}
        </m.div>

        {/* Open button */}
        <m.button
          data-testid='card-pack-dialog-open'
          type='button'
          className='card-pack-dialog__open-btn'
          onClick={onOpen}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 400, damping: 20 }}
          whileTap={{ scale: 0.95 }}
        >
          OPEN
        </m.button>

        {/* Queued packs */}
        <PackQueueRow queue={queue} />
      </div>
    </div>
  )
}

/**
 * Renders the Card Pack Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CardPackDialog() {
  const { phase, isOpen, activePack, queue } = useCardPackData()
  const { startOpening, onCollectComplete, closePack } = useCardPackActions()
  const album = useActiveAlbum()
  const promos = usePromoSchedule()
  const { nowMs } = useCurrentTime({ enabled: phase === 'ready' })

  // Nothing to render while closed.
  if (phase === 'closed') return null

  // Pack Boom preview for the ready screen: what a live window will add when
  // the player opens NOW. The store re-resolves at open time, so this number
  // can only over-promise for the sub-minute expiry race the countdown shows.
  const previewBonus =
    phase === 'ready' && album
      ? resolvePromoEffects(getLivePromos(promos, albumCodeFromAlbumId(album.id), nowMs)).packBonusCards
      : 0

  const handleOpen = () => {
    playAppSound('card.pack.open')
    startOpening()
  }

  const renderStage = () => {
    if (phase === 'outro') {
      return (
        <div className='card-pack-dialog__stage'>
          <CardPackCloseButton testId='card-pack-dialog-close-outro' onClose={closePack} />
          <PackSessionOutro />
        </div>
      )
    }

    // `ready` and `opening` guarantee a non-null `activePack` by construction (see CardPackPhase).
    if (!activePack) return null

    if (phase === 'ready') {
      return (
        <ReadyScreen
          activePack={activePack}
          previewBonus={previewBonus}
          queue={queue}
          onOpen={handleOpen}
          onClose={closePack}
        />
      )
    }

    const bonusCards = activePack.bonusCards ?? 0
    return (
      <div className='card-pack-dialog__stage'>
        <CardPackCloseButton testId='card-pack-dialog-close-pack' onClose={closePack} />

        {bonusCards > 0 && (
          <m.span
            className='card-pack-dialog__boom-chip'
            data-testid='pack-boom-extra-card'
            initial={{ opacity: 0, y: -8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: 380, damping: 22 }}
          >
            +{bonusCards} Town Events
          </m.span>
        )}

        <CardPackOpen
          key={activePack.id}
          packType={activePack.packType}
          cardCount={activePack.cardCount}
          onCollect={onCollectComplete}
          fullscreen
        />
      </div>
    )
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={closePack}
      size='full'
      opaqueBackdrop
      showCloseButton={false}
      closeOnBackdropClick={false}
    >
      <Modal.Content className='card-pack-dialog__content'>{renderStage()}</Modal.Content>
    </Modal>
  )
}
