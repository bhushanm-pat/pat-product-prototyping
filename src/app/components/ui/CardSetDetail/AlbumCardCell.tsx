/**
 * AlbumCardCell
 *
 * Individual card cell for the album set detail grid.
 * Renders owned/unowned state, duplicate badges, and recycle mode selection.
 * Reuses pf-card-pack__* CSS classes to match the pack opening design.
 *
 * @module AlbumCardCell
 */

import { memo, useCallback, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, m as MotionEl } from 'motion/react'
import '@/app/components/card-pack/CardPackOpen.css'
import {
  ALBUM_CARD_RECYCLE_TRANSITION,
  buildAlbumCardCellState,
  getAlbumCardCellAnimation,
  getAlbumCardCellClassName,
  getAlbumCardCellClickIntent,
  splitCardNameRibbonText,
} from './AlbumCardCell.model'

/* ═══════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════ */

const STAR_GRADIENT = {
  enabled: [
    'var(--color-base-100)',
    'var(--color-gold)',
    'var(--color-warning)',
    'color-mix(in oklch, var(--color-warning) 70%, var(--color-error))',
  ],
  disabled: ['var(--color-base-70)', 'var(--color-base-50)', 'var(--color-base-40)', 'var(--color-base-30)'],
} as const
const STAR_STROKE = {
  enabled: 'color-mix(in oklch, var(--color-warning) 65%, var(--color-base-0))',
  disabled: 'var(--color-base-40)',
} as const
const RIBBON_TEXT_FILL = {
  enabled: 'var(--color-base-100)',
  disabled: 'var(--color-base-70)',
} as const

/* ═══════════════════════════════════════════════════
   CARD STARS (matches pack opening exactly)
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Card Stars mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CardStars({ rarity, cardId, disabled }: { rarity: number; cardId: string; disabled?: boolean }) {
  const gradientStops = disabled ? STAR_GRADIENT.disabled : STAR_GRADIENT.enabled
  const stroke = disabled ? STAR_STROKE.disabled : STAR_STROKE.enabled

  return (
    <div className={`pf-card-pack__card-stars${disabled ? ' pf-set-detail__stars--disabled' : ''}`}>
      {Array.from({ length: rarity }, (_, i) => {
        const mid = (rarity - 1) / 2
        const arcY = Math.abs(i - mid) * 2
        return (
          <svg
            key={i}
            className={`pf-card-pack__card-star${rarity === 1 ? ' pf-album-cell__star--single' : ''}`}
            viewBox='0 0 24 24'
            aria-hidden='true'
            style={{ transform: `translateY(${String(arcY)}px)` }}
          >
            <defs>
              <radialGradient id={`pf-sd-${cardId}-${String(i)}`} cx='38%' cy='28%' r='72%'>
                <stop offset='0%' stopColor={gradientStops[0]} />
                <stop offset='25%' stopColor={gradientStops[1]} />
                <stop offset='65%' stopColor={gradientStops[2]} />
                <stop offset='100%' stopColor={gradientStops[3]} />
              </radialGradient>
            </defs>
            <path
              d='M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'
              fill={`url(#pf-sd-${cardId}-${String(i)})`}
              stroke={stroke}
              strokeWidth='0.5'
              strokeLinejoin='round'
            />
          </svg>
        )
      })}
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   CARD NAME RIBBON (matches pack opening exactly)
   ═══════════════════════════════════════════════════ */

/**
 * Renders the Card Name Ribbon mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CardNameRibbon({ name, baseColor, disabled }: { name: string; baseColor: string; disabled?: boolean }) {
  const ribbonText = splitCardNameRibbonText(name)
  const textFill = disabled ? RIBBON_TEXT_FILL.disabled : RIBBON_TEXT_FILL.enabled

  const ribbonClass = disabled
    ? 'pf-card-pack__card-ribbon pf-set-detail__ribbon--disabled'
    : 'pf-card-pack__card-ribbon'

  return (
    <div className={ribbonClass} style={!disabled ? ({ '--set-base-color': baseColor } as CSSProperties) : undefined}>
      <svg
        viewBox={`0 0 100 ${String(ribbonText.svgHeight)}`}
        preserveAspectRatio='xMidYMid meet'
        className='pf-card-pack__card-ribbon-svg'
        role='img'
        aria-label={name}
      >
        {ribbonText.multiLine ? (
          <>
            <text
              x='50'
              y={ribbonText.svgHeight * 0.36}
              textAnchor='middle'
              dominantBaseline='middle'
              fill={textFill}
              fontWeight='900'
              fontSize='10'
              fontFamily='system-ui, sans-serif'
            >
              {ribbonText.line1}
            </text>
            <text
              x='50'
              y={ribbonText.svgHeight * 0.76}
              textAnchor='middle'
              dominantBaseline='middle'
              fill={textFill}
              fontWeight='900'
              fontSize='10'
              fontFamily='system-ui, sans-serif'
            >
              {ribbonText.line2}
            </text>
          </>
        ) : (
          <text
            x='50'
            y={ribbonText.svgHeight / 2}
            textAnchor='middle'
            dominantBaseline='middle'
            fill={textFill}
            fontWeight='900'
            fontSize='11'
            fontFamily='system-ui, sans-serif'
          >
            {ribbonText.line1}
          </text>
        )}
      </svg>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   NEW BADGE (starburst — matches pack opening exactly)
   ═══════════════════════════════════════════════════ */

function NewBadge() {
  return (
    <div className='pf-card-pack__new-badge'>
      <div className='pf-card-pack__new-badge-star pf-album-cell__new-badge-star'>
        <span className='pf-card-pack__new-badge-text'>NEW</span>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   CHECKMARK ICON (for recycle selection)
   ═══════════════════════════════════════════════════ */

function CheckIcon() {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={3}
      strokeLinecap='round'
      strokeLinejoin='round'
    >
      <path d='M5 13l4 4L19 7' />
    </svg>
  )
}

/* ═══════════════════════════════════════════════════
   ALBUM CARD CELL
   ═══════════════════════════════════════════════════ */

export interface AlbumCardCellProps {
  card: { id: string; name: string; rarity: 1 | 2 | 3 | 4 | 5; frontImage: string }
  cardBackImage: string
  baseColor: string
  isOwned: boolean
  count: number
  isNew: boolean
  index: number
  selected: boolean
  dimmed: boolean
  isSetComplete: boolean
  onSelect: () => void
  isRecycleMode: boolean
  recycleSelected: number
  recycleAvailable: number
  onRecycleSelect: () => void
  onRecycleDeselect: () => void
  /** Wild Horseshoe held: missing cells become focusable and show the corner badge. */
  wildSelectable?: boolean
  /** Rendered on the elevated focused layer (above the inspect overlay) for missing cells. */
  wildAction?: ReactNode
}

export const AlbumCardCell = memo(function AlbumCardCell({
  card,
  cardBackImage,
  baseColor,
  isOwned,
  count,
  isNew,
  index,
  selected,
  dimmed,
  isSetComplete,
  onSelect,
  isRecycleMode,
  recycleSelected,
  recycleAvailable,
  onRecycleSelect,
  onRecycleDeselect,
  wildSelectable = false,
  wildAction,
}: AlbumCardCellProps) {
  const { duplicates, isRecyclable, hasRecycleSelection, remainingRecyclable, isInteractive } = buildAlbumCardCellState(
    {
      count,
      isOwned,
      isRecycleMode,
      recycleSelected,
      recycleAvailable,
      wildSelectable,
    },
  )

  const animation = getAlbumCardCellAnimation({
    index,
    selected,
    dimmed,
    isRecycleMode,
    isRecyclable,
    hasRecycleSelection,
  })
  const clickIntent = getAlbumCardCellClickIntent({
    isOwned,
    isRecycleMode,
    isRecyclable,
    hasRecycleSelection,
    remainingRecyclable,
    wildSelectable,
  })

  /* Click handler */
  const handleClick = useCallback(() => {
    if (clickIntent === 'recycle-select') {
      onRecycleSelect()
    } else if (clickIntent === 'recycle-deselect') {
      onRecycleDeselect()
    } else if (clickIntent === 'select') {
      // Wild Horseshoe held: missing cells become inspectable so the player
      // can target them for redemption.
      onSelect()
    }
  }, [clickIntent, onSelect, onRecycleSelect, onRecycleDeselect])

  const cellClasses = getAlbumCardCellClassName({
    selected,
    isRecycleMode,
    isRecyclable,
    hasRecycleSelection,
    isInteractive,
  })

  return (
    <MotionEl.div
      data-testid='album-card-cell-click'
      className={cellClasses}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={animation.animate}
      transition={animation.transition}
      onClick={handleClick}
    >
      <div
        className={`pf-set-detail__card-container${isOwned ? ` pf-card-pack__card--rarity-${String(card.rarity)}` : ''}`}
      >
        {/* Stars above card — gold for owned, gray for unowned */}
        <CardStars rarity={card.rarity} cardId={card.id} disabled={!isOwned} />

        {/* Card frame with image area */}
        <div
          className={`pf-card-pack__card-frame${isOwned ? ` pf-card-pack__card-frame--rarity-${String(card.rarity)}` : ' pf-set-detail__frame--disabled'}${isOwned && isSetComplete && !isRecycleMode ? ' pf-set-detail__card-frame--complete' : ''}`}
        >
          <div className='pf-card-pack__card-img-area'>
            <img
              src={isOwned ? card.frontImage : cardBackImage}
              alt={card.name}
              className={`pf-card-pack__card-img${isOwned ? '' : ' pf-album-cell__img--unowned'}`}
              draggable={false}
            />
          </div>
        </div>

        {/* Name ribbon — colored for owned, gray for unowned */}
        <CardNameRibbon name={card.name} baseColor={baseColor} disabled={!isOwned} />

        {/* NEW starburst badge — only for newly collected cards (hidden in recycle mode) */}
        {isOwned && isNew && !isRecycleMode && <NewBadge />}

        {/* Normal mode: Duplicate badge — gold pill */}
        {!isRecycleMode && duplicates > 0 && <div className='pf-set-detail__dupe-badge'>+{duplicates}</div>}

        {/* Wild Horseshoe held: corner badge marks redeemable missing cards */}
        {wildSelectable && !isOwned && (
          <img
            src='/assets/images/albums/frontier/wild-horseshoe.webp'
            alt=''
            aria-hidden='true'
            draggable={false}
            className='pf-album-cell__wild-badge'
            data-testid='wild-cell-badge'
          />
        )}

        {/* Wild Horseshoe redemption action — rides the elevated focused layer */}
        {selected && wildAction}

        {/* Recycle mode: recyclable count badge — star-colored (hide when 0) */}
        {isRecycleMode && isRecyclable && remainingRecyclable > 0 && (
          <div className='pf-recycle__count-badge'>×{remainingRecyclable}</div>
        )}

        {/* Recycle mode: selection checkmark */}
        <AnimatePresence>
          {isRecycleMode && hasRecycleSelection && (
            <MotionEl.div
              className='pf-recycle__checkmark'
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 45 }}
              transition={ALBUM_CARD_RECYCLE_TRANSITION}
            >
              <CheckIcon />
            </MotionEl.div>
          )}
        </AnimatePresence>
      </div>
    </MotionEl.div>
  )
})
