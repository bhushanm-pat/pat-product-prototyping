/**
 * PastAlbumCard — collapsible accordion card for past (completed/expired) albums.
 * Extracted from AlbumsPage to keep the main page under line limits.
 */

import { useCallback, useMemo, useState } from 'react'
import { m as MotionEl, AnimatePresence } from 'motion/react'
import { Pressable } from '@/app/components/ui'
import { AlbumSetIcon } from '@/app/components/ui/AlbumSetIcon/AlbumSetIcon'
import type { AlbumSetIconProps } from '@/app/components/ui/AlbumSetIcon/AlbumSetIcon'
import {
  useAlbumActions,
  useAlbumProgress,
  useIsSetClaimed,
  usePastAlbums,
  useSetHasNewCards,
} from '@/app/stores/albums/useAlbumStore'
import type { Album } from '@/app/stores/albums/useAlbumStore'
import { formatCompact } from '@/app/utils/formatUtils'
import { useLoadAlbumFont, getAlbumFont } from './albumFontUtils'
import './PastAlbumCard.css'

interface PastAlbumCardProps {
  album: Album
  isExpanded: boolean
  onToggle: (albumId: string) => void
  onSetClick: (albumId: string, setId: string) => void
}

/**
 * Renders the Past Album Card mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PastAlbumCard({ album, isExpanded, onToggle, onSetClick }: PastAlbumCardProps) {
  const progress = useAlbumProgress(album.id)
  const overallPct = progress.totalCards > 0 ? Math.round((progress.totalOwned / progress.totalCards) * 100) : 0

  useLoadAlbumFont(isExpanded ? album : undefined)
  const albumFont = isExpanded ? getAlbumFont(album) : undefined

  const isCompleted = album.status === 'completed'

  return (
    <div className='past-album'>
      {/* Collapsed header */}
      <Pressable
        data-testid='past-album-card-toggle'
        onClick={() => {
          onToggle(album.id)
        }}
        aria-expanded={isExpanded}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          inlineSize: '100%',
          padding: '10px 14px',
          color: 'var(--color-base-0)',
        }}
      >
        <img
          src={album.bannerImage}
          alt=''
          className={`past-album__thumb${album.status === 'expired' ? ' past-album__thumb--expired' : ''}`}
          draggable={false}
        />

        <div className='past-album__header-text'>
          <div className='past-album__title'>{album.name}</div>
          <span className={`past-album__status${isCompleted ? ' past-album__status--completed' : ''}`}>
            {isCompleted ? 'Completed' : 'Expired'}
          </span>
        </div>

        <div className='past-album__stats'>
          <span className={`past-album__count${isCompleted ? ' past-album__count--completed' : ''}`}>
            {progress.totalOwned}/{progress.totalCards}
          </span>
          <div className='past-album__mini-track'>
            <div
              className={`past-album__mini-fill${isCompleted ? ' past-album__mini-fill--completed' : ''}`}
              style={{ inlineSize: `${String(overallPct)}%` }}
            />
          </div>
        </div>

        <MotionEl.svg
          viewBox='0 0 24 24'
          fill='none'
          stroke='var(--color-white-alpha-50)'
          strokeWidth={2.5}
          strokeLinecap='round'
          strokeLinejoin='round'
          className='past-album__chevron'
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
        >
          <path d='M6 9l6 6 6-6' />
        </MotionEl.svg>
      </Pressable>

      {/* Expanded content */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <MotionEl.div
            className='past-album__expanded'
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <div className='past-album__expanded-inner'>
              <AlbumBanner album={album} albumFont={albumFont} />

              <ProgressBar
                isCompleted={isCompleted}
                totalOwned={progress.totalOwned}
                totalCards={progress.totalCards}
                overallPct={overallPct}
              />

              <div className='past-album__set-grid'>
                {album.sets.map((albumSet, i) => {
                  const sp = progress.sets.find((s) => s.setId === albumSet.id)
                  const owned = sp?.owned ?? 0
                  const total = sp?.total ?? 9
                  const isIncompleteExpired = album.status === 'expired' && owned < total
                  return (
                    <MotionEl.div
                      key={albumSet.id}
                      className={isIncompleteExpired ? 'past-album__set-cell--dimmed' : undefined}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.025, duration: 0.25 }}
                    >
                      <SetIconWithBadge
                        data-testid='past-album-card-set-click'
                        setId={albumSet.id}
                        name={albumSet.name}
                        image={albumSet.image}
                        baseColor={albumSet.baseColor}
                        owned={owned}
                        total={total}
                        size={85}
                        fontFamily={albumFont}
                        onClick={() => {
                          onSetClick(album.id, albumSet.id)
                        }}
                      />
                    </MotionEl.div>
                  )
                })}
              </div>
            </div>
          </MotionEl.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════ */

function AlbumBanner({ album, albumFont }: { album: Album; albumFont: string | undefined }) {
  const isCompleted = album.status === 'completed'
  return (
    <div className='past-album__banner'>
      <img
        src={album.bannerImage}
        alt=''
        className={`past-album__banner-img${album.status === 'expired' ? ' past-album__banner-img--expired' : ''}`}
        draggable={false}
      />

      <div className='past-album__banner-overlay'>
        <h3 className='past-album__banner-title' style={{ fontFamily: albumFont }}>
          {album.name}
        </h3>

        <p className='past-album__banner-subtitle' style={{ fontFamily: albumFont }}>
          {isCompleted ? 'Album completed!' : 'Rewards expired'}
        </p>

        <div className='past-album__banner-rewards'>
          {album.rewards.map((reward) => (
            <div key={reward.type} className='past-album__banner-reward-item'>
              <img
                src={reward.icon}
                alt={reward.label}
                className={`past-album__banner-reward-img${album.status === 'expired' ? ' past-album__banner-reward-img--expired' : ''}`}
                draggable={false}
              />
              <span className='past-album__banner-reward-amount'>{formatCompact(reward.amount)}</span>
              <span className='past-album__banner-reward-label'>{reward.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProgressBar({
  isCompleted,
  totalOwned,
  totalCards,
  overallPct,
}: {
  isCompleted: boolean
  totalOwned: number
  totalCards: number
  overallPct: number
}) {
  return (
    <div className='past-album__progress'>
      <span className={`past-album__progress-label${isCompleted ? ' past-album__progress-label--completed' : ''}`}>
        {isCompleted ? 'Completed!' : 'Season ended'}
      </span>
      <div className='past-album__progress-track'>
        <div
          className={`past-album__progress-fill${isCompleted ? ' past-album__progress-fill--completed' : ''}`}
          style={{ inlineSize: `${String(overallPct)}%` }}
        />
        <span className='past-album__progress-text'>
          {totalOwned}/{totalCards}
        </span>
      </div>
    </div>
  )
}

/**
 * Renders the Set Icon With Badge mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function SetIconWithBadge(props: AlbumSetIconProps & { setId: string }) {
  const { setId, ...iconProps } = props
  const hasNewCards = useSetHasNewCards(setId)
  const isClaimed = useIsSetClaimed(setId)
  const isComplete = iconProps.total > 0 && iconProps.owned >= iconProps.total
  const claimable = isComplete && !isClaimed
  return <AlbumSetIcon {...iconProps} hasNewCards={hasNewCards} claimable={claimable} />
}

/* ═══════════════════════════════════════════════════
   PREVIOUS SEASONS SECTION
   ═══════════════════════════════════════════════════ */

/**
 * Self-contained section for past album accordion.
 * Manages its own expand/collapse state so toggling a past season
 * does NOT re-render the active album grid above.
 */
export function PreviousSeasons() {
  const pastAlbums = usePastAlbums()
  const { selectSet } = useAlbumActions()
  const [expandedPastId, setExpandedPastId] = useState<string | null>(null)

  const sortedPastAlbums = useMemo(() => [...pastAlbums].sort((a, b) => b.season - a.season), [pastAlbums])

  const togglePastAlbum = useCallback((albumId: string) => {
    setExpandedPastId((prev) => (prev === albumId ? null : albumId))
  }, [])

  if (sortedPastAlbums.length === 0) return null

  return (
    <div className='previous-seasons'>
      {/* Section header */}
      <div className='previous-seasons__header'>
        <div className='previous-seasons__rule' />
        <span className='previous-seasons__label'>Previous Seasons</span>
        <div className='previous-seasons__rule' />
      </div>

      {/* Accordion cards */}
      <div className='previous-seasons__list'>
        {sortedPastAlbums.map((pastAlbum) => (
          <PastAlbumCard
            key={pastAlbum.id}
            album={pastAlbum}
            isExpanded={expandedPastId === pastAlbum.id}
            onToggle={togglePastAlbum}
            onSetClick={selectSet}
          />
        ))}
      </div>
    </div>
  )
}
