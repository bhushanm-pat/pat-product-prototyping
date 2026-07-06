import { AnimatePresence } from 'motion/react'
import type { AlbumCard } from '@/app/stores/albums/useAlbumStore'
import { AlbumCardCell } from './AlbumCardCell'
import type { CardSetGridCard } from './CardSetDetail.types'
import { DissolvingCardCell } from './DissolvingCardCell'
import type { WildConfirmCard } from './WildRedeemConfirm'

interface CardSetGridProps {
  cards: readonly CardSetGridCard[]
  cardBackImage: string
  baseColor: string
  isRecycleMode: boolean
  isSetComplete: boolean
  onCardSelect: (index: number) => void
  onRecycleSelect: (cardId: string, rarity: AlbumCard['rarity']) => void
  onRecycleDeselect: (cardId: string) => void
  onWildCardRequest: (card: WildConfirmCard) => void
}

interface CardSetWildUseButtonProps {
  card: AlbumCard
  onWildCardRequest: (card: WildConfirmCard) => void
}

/**
 * Renders the CardSetDetail card grid, including recycle selection state and dissolving cells.
 */
export function CardSetGrid({
  cards,
  cardBackImage,
  baseColor,
  isRecycleMode,
  isSetComplete,
  onCardSelect,
  onRecycleSelect,
  onRecycleDeselect,
  onWildCardRequest,
}: CardSetGridProps) {
  return (
    <div className='pf-set-detail__grid'>
      {cards.map((item) => (
        <AnimatePresence key={item.card.id}>
          {!item.isDissolving ? (
            <AlbumCardCell
              card={item.card}
              cardBackImage={cardBackImage}
              baseColor={baseColor}
              isOwned={item.isOwned}
              count={item.count}
              isNew={item.isNew}
              index={item.index}
              selected={item.selected}
              dimmed={item.dimmed}
              isSetComplete={isSetComplete}
              onSelect={() => {
                onCardSelect(item.index)
              }}
              isRecycleMode={isRecycleMode}
              recycleSelected={item.recycleSelected}
              recycleAvailable={item.recycleAvailable}
              onRecycleSelect={() => {
                onRecycleSelect(item.card.id, item.card.rarity)
              }}
              onRecycleDeselect={() => {
                onRecycleDeselect(item.card.id)
              }}
              wildSelectable={item.wildSelectable}
              wildAction={
                item.wildSelectable ? (
                  <CardSetWildUseButton card={item.card} onWildCardRequest={onWildCardRequest} />
                ) : undefined
              }
            />
          ) : (
            <DissolvingCardCell key={`dissolve-${item.card.id}`} card={item.card} baseColor={baseColor} />
          )}
        </AnimatePresence>
      ))}
    </div>
  )
}

function CardSetWildUseButton({ card, onWildCardRequest }: CardSetWildUseButtonProps) {
  return (
    <button
      type='button'
      className='pf-album-cell__wild-use'
      data-testid='wild-use-button'
      onClick={(event) => {
        event.stopPropagation()
        onWildCardRequest({ id: card.id, name: card.name, frontImage: card.frontImage })
      }}
    >
      Use Wild Horseshoe
    </button>
  )
}
