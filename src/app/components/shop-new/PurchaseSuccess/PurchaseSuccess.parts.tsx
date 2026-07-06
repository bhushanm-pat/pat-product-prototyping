import { formatGC } from '@/app/data/shopNewData'
import { getLuckyDropChanceCopy, type LuckyDrop } from '@/app/stores/offers/useLuckyDropStore'
import { m } from 'motion/react'

import type { PurchaseSuccessParticle } from './purchaseSuccessModel'

interface PurchaseSuccessPartsProps {
  gcAmount: number
  scAmount: number
  freeSpinsAmount: number
  countValue: number
  bonusValue: number
  continueLabel: string
  luckyDrop: LuckyDrop | null
  prefersReducedMotion: boolean | null
  showParticles: boolean
  struck: boolean
  showStrikeParticles: boolean
  isHero: boolean
  baseParticles: readonly PurchaseSuccessParticle[]
  strikeParticles: readonly PurchaseSuccessParticle[]
  onComplete: () => void
}

/**
 * Renders the Purchase Success presentation tree from shell-derived state.
 *
 * @param props - Purchase receipt values, Lucky Drop state, animation flags, and completion callback.
 * @returns JSX for the animated purchase success surface.
 */
export function PurchaseSuccessParts({
  gcAmount,
  scAmount,
  freeSpinsAmount,
  countValue,
  bonusValue,
  continueLabel,
  luckyDrop,
  prefersReducedMotion,
  showParticles,
  struck,
  showStrikeParticles,
  isHero,
  baseParticles,
  strikeParticles,
  onComplete,
}: PurchaseSuccessPartsProps) {
  return (
    <m.div
      className='sn-success'
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {/* Lucky Drop 5x: persistent radial gold wash behind everything */}
      {luckyDrop && isHero && struck && !prefersReducedMotion && (
        <m.div
          className='sn-success__ld-wash'
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          aria-hidden='true'
        />
      )}

      {/* Lucky Drop: single gold flash pass at the beat */}
      {luckyDrop && struck && !prefersReducedMotion && (
        <m.div
          className='sn-success__ld-flash'
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.35, 0] }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          aria-hidden='true'
        />
      )}

      {/* Checkmark SVG with draw animation */}
      <m.svg className='sn-success__check' viewBox='0 0 50 50' width='64' height='64'>
        <m.circle
          cx='25'
          cy='25'
          r='22'
          fill='none'
          stroke='var(--color-sc)'
          strokeWidth='2'
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
        <m.path
          d='M14 26 L22 34 L36 18'
          fill='none'
          stroke='var(--color-sc)'
          strokeWidth='3'
          strokeLinecap='round'
          strokeLinejoin='round'
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, delay: 0.3, ease: 'easeOut' }}
        />
      </m.svg>

      <m.h2
        className='sn-success__title'
        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.25 }}
      >
        Purchase Complete
      </m.h2>

      {/* Lucky Drop badge slot: space reserved from first paint, fills at the beat */}
      {luckyDrop && (
        <div className={`sn-success__ld-slot${isHero ? ' sn-success__ld-slot--hero' : ''}`}>
          {struck && (
            <m.div
              data-testid='lucky-drop-badge'
              className={`sn-success__ld-badge${isHero ? ' sn-success__ld-badge--hero' : ''}${
                prefersReducedMotion ? ' sn-success__ld-badge--static' : ''
              }`}
              initial={prefersReducedMotion ? false : { scale: 2.2, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            >
              LUCKY DROP ×{luckyDrop.multiplier}!
            </m.div>
          )}
        </div>
      )}

      {/* Gold particles */}
      {showParticles &&
        baseParticles.map((p) => (
          <m.div
            key={p.id}
            className='sn-success__particle'
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0 }}
            animate={{
              x: p.targetX,
              y: p.targetY + 50,
              opacity: 0,
              rotate: p.rotation,
              scale: p.scale,
            }}
            transition={{
              duration: 1,
              ease: 'easeOut',
              scale: { duration: 0.3, ease: 'easeOut' },
            }}
            aria-hidden='true'
          />
        ))}

      {/* Lucky Drop strike particles */}
      {showStrikeParticles &&
        strikeParticles.map((p) => (
          <m.div
            key={`ld-${String(p.id)}`}
            className='sn-success__particle'
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0 }}
            animate={{
              x: p.targetX,
              y: p.targetY + 30,
              opacity: 0,
              rotate: p.rotation,
              scale: p.scale,
            }}
            transition={{
              duration: 1,
              ease: 'easeOut',
              scale: { duration: 0.3, ease: 'easeOut' },
            }}
            aria-hidden='true'
          />
        ))}

      {/* Amount counter — hidden sizer reserves the final text box so the
          growing number never reflows the column (the button must not move) */}
      <m.div
        className='sn-success__amount'
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.25 }}
      >
        <span className='sn-success__count-sizer' aria-hidden='true'>
          +{formatGC(gcAmount)} Gold Coins
        </span>
        <span className='sn-success__count-live'>+{formatGC(countValue)} Gold Coins</span>
      </m.div>

      {/* Lucky Drop bonus line: present with the receipt, number celebrates at the beat */}
      {luckyDrop && (
        <m.div
          data-testid='lucky-drop-bonus-line'
          className={`sn-success__ld-bonus${struck ? ' sn-success__ld-bonus--struck' : ''}`}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55, duration: 0.25 }}
        >
          <span className='sn-success__count-sizer' aria-hidden='true'>
            +{formatGC(luckyDrop.bonusGc)} Gold Coins — Lucky Drop
          </span>
          <span className='sn-success__count-live'>+{formatGC(bonusValue)} Gold Coins — Lucky Drop</span>
        </m.div>
      )}

      {scAmount > 0 && (
        <m.div
          className='sn-success__sc'
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.25 }}
        >
          +{String(scAmount)} Free Sweepstake Coins
        </m.div>
      )}

      {freeSpinsAmount > 0 && (
        <m.div
          className='sn-success__sc'
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.25 }}
        >
          +{String(freeSpinsAmount)} Free SC Spins
        </m.div>
      )}

      <m.dl
        className='sn-success__receipt'
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55, duration: 0.25 }}
      >
        <div className='sn-success__receipt-row'>
          <dt>Purchased</dt>
          <dd>{formatGC(gcAmount)} Gold Coins</dd>
        </div>
        {scAmount > 0 && (
          <div className='sn-success__receipt-row'>
            <dt>Included free</dt>
            <dd>{String(scAmount)} Free SC</dd>
          </div>
        )}
        {freeSpinsAmount > 0 && (
          <div className='sn-success__receipt-row'>
            <dt>Included free</dt>
            <dd>{String(freeSpinsAmount)} Free SC Spins</dd>
          </div>
        )}
        {luckyDrop && (
          <div className='sn-success__receipt-row' data-testid='lucky-drop-receipt-row'>
            <dt>Lucky Drop (×{luckyDrop.multiplier})</dt>
            <dd className='sn-success__receipt-ld'>+{formatGC(luckyDrop.bonusGc)} Gold Coins</dd>
          </div>
        )}
        <div className='sn-success__receipt-row'>
          <dt>Status</dt>
          <dd>Added to wallet</dd>
        </div>
      </m.dl>

      {/* Lucky Drop explainer: disclosed chance, derived from config */}
      {luckyDrop && (
        <m.p
          data-testid='lucky-drop-explainer'
          className='sn-success__ld-explainer'
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65, duration: 0.25 }}
        >
          {getLuckyDropChanceCopy()} packages strikes a Lucky Drop.
        </m.p>
      )}

      <m.button
        data-testid='purchase-success-complete'
        className='sn-success__continue'
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.75, duration: 0.25 }}
        whileTap={{ scale: 0.95 }}
        onClick={onComplete}
      >
        {continueLabel}
      </m.button>

      {/* Screen-reader announcement: polite, fires on mount of the strike state */}
      {luckyDrop && (
        <div className='sn-success__live' role='status' aria-live='polite'>
          Lucky Drop times {luckyDrop.multiplier}: {formatGC(luckyDrop.bonusGc)} bonus Gold Coins added.
        </div>
      )}
    </m.div>
  )
}
