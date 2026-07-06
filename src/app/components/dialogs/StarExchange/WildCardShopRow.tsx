/**
 * WildCardShopRow
 *
 * Premium Star Exchange row selling the Wild Horseshoe — a star-priced item
 * that converts into any one missing card of the player's choice. Honest by
 * construction: the price, the per-season cap meter, and the "usable this
 * season" expiry are always visible; disabled states always carry their
 * reason as text. Renders nothing off the wild-enabled album, so PlayFame's
 * exchange is byte-identical.
 */

import { AnimatePresence, m as MotionEl } from 'motion/react'
import { useState } from 'react'
import {
  WILD_CARD_SEASON_CAP,
  WILD_CARD_STAR_PRICE,
  WILD_FINAL_DISCLOSURE_MS,
  isSeasonOpen,
  isWildCardAlbum,
} from '@/app/data/prototypes/frontierTrail'
import { formatRemaining } from '@/app/components/frontier-trail/promoFormat'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import {
  useActiveAlbum,
  useAlbumActions,
  useAlbumProgress,
  useStarBalance,
  useWildCardData,
} from '@/app/stores/albums/useAlbumStore'

const HORSESHOE_ART = '/assets/images/albums/frontier/wild-horseshoe.webp'

type SheetPhase = 'closed' | 'confirm' | 'success'

interface WildCardShopRowProps {
  /** Closes the Star Exchange (the routed "Choose its card" handoff). */
  onClose: () => void
}

/** Renders the Wild Horseshoe premium row inside the Star Exchange. */
export function WildCardShopRow({ onClose }: WildCardShopRowProps) {
  const album = useActiveAlbum()
  const balance = useStarBalance()
  const { held, usedThisSeason } = useWildCardData()
  const { purchaseWildCard } = useAlbumActions()
  const progress = useAlbumProgress(album?.id ?? '')
  const [sheet, setSheet] = useState<SheetPhase>('closed')
  const { nowMs } = useCurrentTime()

  if (!album || !isWildCardAlbum(album)) return null
  // "Usable this season" cannot be sold after the close (S3) — row and
  // purchase action both gate on the authored end date.
  if (!isSeasonOpen(album, nowMs)) return null

  const inFinalDay = Date.parse(album.endDate) - nowMs <= WILD_FINAL_DISCLOSURE_MS
  const usabilityNote = inFinalDay
    ? `usable for ${formatRemaining(Date.parse(album.endDate), nowMs)}`
    : 'usable this season'
  const albumComplete = progress.totalCards > 0 && progress.totalOwned >= progress.totalCards
  const capped = usedThisSeason >= WILD_CARD_SEASON_CAP
  const affordable = balance >= WILD_CARD_STAR_PRICE

  const reason = albumComplete
    ? 'Album complete'
    : capped
      ? `Season limit reached (${String(usedThisSeason)} of ${String(WILD_CARD_SEASON_CAP)})`
      : !affordable
        ? `Need ${String(WILD_CARD_STAR_PRICE - balance)} more ★`
        : null

  const handleBuy = () => {
    if (purchaseWildCard()) {
      setSheet('success')
    } else {
      // Fail closed (balance raced below the price): back to the row, whose
      // reason text now explains why.
      setSheet('closed')
    }
  }

  return (
    <div className='pf-star-exchange__wild' data-testid='wild-card-shop-row'>
      <div className='pf-star-exchange__wild-row'>
        <img className='pf-star-exchange__wild-art' src={HORSESHOE_ART} alt='' draggable={false} />

        <div className='pf-star-exchange__wild-text'>
          <span className='pf-star-exchange__wild-name'>Wild Horseshoe</span>
          <span className='pf-star-exchange__wild-copy'>Becomes any missing card you choose</span>
          <span className='pf-star-exchange__wild-meta'>
            {held > 0
              ? `${String(held)} held · ${usabilityNote}`
              : `${String(usedThisSeason)} of ${String(WILD_CARD_SEASON_CAP)} used · ${usabilityNote}`}
          </span>
        </div>

        <div className='pf-star-exchange__wild-side'>
          <span className='pf-star-exchange__wild-price'>{WILD_CARD_STAR_PRICE} ★</span>
          {reason === null ? (
            <button
              type='button'
              className='pf-star-exchange__wild-buy'
              data-testid='wild-card-buy'
              onClick={() => {
                setSheet('confirm')
              }}
            >
              Get it
            </button>
          ) : (
            <span className='pf-star-exchange__wild-reason'>{reason}</span>
          )}
        </div>
      </div>

      <AnimatePresence>
        {sheet !== 'closed' && (
          <MotionEl.div
            className='pf-star-exchange__wild-sheet'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            <MotionEl.div
              className='pf-star-exchange__wild-sheet-card'
              initial={{ scale: 0.9, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 6 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            >
              <img className='pf-star-exchange__wild-sheet-art' src={HORSESHOE_ART} alt='' draggable={false} />

              {sheet === 'confirm' ? (
                <>
                  <p className='pf-star-exchange__wild-sheet-title'>Get a Wild Horseshoe?</p>
                  <p className='pf-star-exchange__wild-sheet-text'>
                    {WILD_CARD_STAR_PRICE} ★ · {String(usedThisSeason)} of {String(WILD_CARD_SEASON_CAP)} used this
                    season · usable this season
                  </p>
                  <div className='pf-star-exchange__wild-sheet-actions'>
                    <button
                      data-testid='wild-card-shop-row-sheet'
                      type='button'
                      className='pf-star-exchange__wild-secondary'
                      onClick={() => {
                        setSheet('closed')
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type='button'
                      className='pf-star-exchange__wild-primary'
                      data-testid='wild-card-confirm'
                      onClick={handleBuy}
                    >
                      Confirm · {WILD_CARD_STAR_PRICE} ★
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className='pf-star-exchange__wild-sheet-title'>Wild Horseshoe is yours!</p>
                  <p className='pf-star-exchange__wild-sheet-text'>
                    Open any set and pick the missing card it becomes.
                  </p>
                  <div className='pf-star-exchange__wild-sheet-actions'>
                    <button
                      data-testid='wild-card-shop-row-sheet-2'
                      type='button'
                      className='pf-star-exchange__wild-secondary'
                      onClick={() => {
                        setSheet('closed')
                      }}
                    >
                      Later
                    </button>
                    <button
                      type='button'
                      className='pf-star-exchange__wild-primary'
                      data-testid='wild-card-choose-cta'
                      onClick={() => {
                        setSheet('closed')
                        onClose()
                      }}
                    >
                      Choose its card
                    </button>
                  </div>
                </>
              )}
            </MotionEl.div>
          </MotionEl.div>
        )}
      </AnimatePresence>
    </div>
  )
}
