import { m as MotionEl } from 'motion/react'
import type { AlbumCard } from '@/app/stores/albums/albumTypes'
import { CardNameRibbon, CardStars } from './AlbumCardCell'

interface DissolvingCardCellProps {
  baseColor: string
  card: AlbumCard
}

/** Dissolve animation shown while a selected duplicate is being recycled. */
export function DissolvingCardCell({ baseColor, card }: DissolvingCardCellProps) {
  return (
    <MotionEl.div
      className='pf-set-detail__card-cell'
      initial={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
      animate={{ scale: 0.3, opacity: 0, filter: 'blur(8px)' }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ duration: 0.45, ease: 'easeIn' }}
      style={{ pointerEvents: 'none' }}
    >
      <div className={`pf-set-detail__card-container pf-card-pack__card--rarity-${String(card.rarity)}`}>
        <CardStars rarity={card.rarity} cardId={card.id} />
        <div className={`pf-card-pack__card-frame pf-card-pack__card-frame--rarity-${String(card.rarity)}`}>
          <div className='pf-card-pack__card-img-area'>
            <img src={card.frontImage} alt={card.name} className='pf-card-pack__card-img' draggable={false} />
          </div>
        </div>
        <CardNameRibbon name={card.name} baseColor={baseColor} />
      </div>
    </MotionEl.div>
  )
}
