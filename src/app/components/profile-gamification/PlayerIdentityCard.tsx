import { useMemo, useState } from 'react'
import { Heart, History, Library, ShieldCheck } from 'lucide-react'
import { m as MotionEl, useReducedMotion } from 'motion/react'
import { useNavigate } from 'react-router-dom'

import { useBrand } from '@/app/brands'
import { AchievementPreview } from '@/app/components/achievements/AchievementPreview'
import { useAchievementSummary } from '@/app/components/achievements/useAchievementSummary'
import { ProfileShowcaseLoadout } from '@/app/components/profile-showcase'
import { useMyAvatarSrc } from '@/app/components/series-frames'
import { buildBrandSearch, buildGameRoute } from '@/app/config/routes'
import { validateUsername } from '@/app/pages/NewProfilePage/lib/profileLogic'
import { playAppSound } from '@/app/audio/appAudioManager'
import { getProfileActivityHints } from '@/app/data/prototypes/profileActivity'
import { getFrameDef, SERIES_FRAMES } from '@/app/data/prototypes/seriesFrames'
import { useActiveAlbum, useAlbumProgress } from '@/app/stores/albums/useAlbumStore'
import { useEquippedFrame, useUnlockedFrames } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { isFavoriteHotlistSupported, useFavoriteGamesForBrand } from '@/app/stores/features/useFavoriteGamesStore'
import { useLastGameReentryForBrand } from '@/app/stores/features/useLastGameReentryStore'
import { usePlayerIdentityActions, usePlayerIdentityForBrand } from '@/app/stores/profile/usePlayerIdentityStore'
import { ProfileActionRow, ProfileInfoRow } from './ProfileActionRows'
import { ProfileFramePanel } from './ProfileFramePanel'
import { ProfileIdentityHero } from './ProfileIdentityHero'

function getCollectionPercent(owned: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((owned / total) * 100)
}

function buildAccountSectionSearch(brandId: string): string {
  const params = new URLSearchParams({ b: brandId, section: 'verification-status' })
  return `?${params.toString()}`
}

interface PlayerIdentityCardProps {
  presentation?: 'standard' | 'badge-first'
}

/**
 * Brand-styled player identity and profile loadout panel.
 */
export function PlayerIdentityCard({ presentation = 'standard' }: PlayerIdentityCardProps) {
  const brand = useBrand()
  const navigate = useNavigate()
  const prefersReducedMotion = useReducedMotion()
  const activeAlbum = useActiveAlbum()
  const albumProgress = useAlbumProgress(activeAlbum?.id ?? '')
  const achievementSummary = useAchievementSummary(brand.id)
  const favoriteGames = useFavoriteGamesForBrand(brand.id)
  const lastGame = useLastGameReentryForBrand(brand.id)
  const { nickname, defaultNickname } = usePlayerIdentityForBrand(brand.id)
  const { setNickname } = usePlayerIdentityActions()
  const avatarSrc = useMyAvatarSrc()
  const equippedFrame = useEquippedFrame()
  const unlockedFrames = useUnlockedFrames()
  const [isEditingNickname, setIsEditingNickname] = useState(false)
  const [isFramePickerOpen, setIsFramePickerOpen] = useState(false)
  const [draftNickname, setDraftNickname] = useState(nickname)
  const [nicknameError, setNicknameError] = useState<string | null>(null)

  const collectionPercent = getCollectionPercent(albumProgress.totalOwned, albumProgress.totalCards)
  const packCount = achievementSummary.facts.queuedPacks
  const isBadgeFirst = presentation === 'badge-first'
  const equippedFrameLabel = equippedFrame === null ? 'No frame equipped' : getFrameDef(equippedFrame).label
  const frameProgressLabel =
    unlockedFrames.length === 0
      ? 'Complete Style Series week'
      : `${String(unlockedFrames.length)}/${String(SERIES_FRAMES.length)} unlocked`
  const favoritesSupported = isFavoriteHotlistSupported(brand.id)
  const favoriteCount = favoritesSupported ? favoriteGames.length : 0
  const activityHints = useMemo(() => getProfileActivityHints(brand.id), [brand.id])
  const favoriteFallbackLabel = activityHints.suggestedFavorites
    .slice(0, 2)
    .map((game) => game.title)
    .join(' · ')
  const favoriteValue = favoriteCount > 0 ? `${String(favoriteCount)} saved` : 'Build your hotlist'
  const favoriteMeta =
    favoriteCount > 0
      ? (favoriteGames[0]?.title ?? 'Saved games ready')
      : favoriteFallbackLabel
        ? `Suggested: ${favoriteFallbackLabel}`
        : 'Browse slots to find favorites'
  const favoriteBadgeFirstValue = favoriteCount > 0 ? `${String(favoriteCount)} saved` : 'Game picks'
  const recentValue = lastGame?.game.title ?? 'Ready to play'
  const recentMeta = lastGame
    ? `${String(lastGame.spinCount)} spins`
    : activityHints.nextGame
      ? activityHints.nextGame.title
      : 'Open slots'

  const facts = useMemo(
    () => ({
      achievementUnlockedCount: achievementSummary.unlockedCount,
      achievementTotalCount: achievementSummary.totalCount,
      collectionPercent,
      favoriteCount,
      packCount,
    }),
    [achievementSummary.totalCount, achievementSummary.unlockedCount, collectionPercent, favoriteCount, packCount],
  )

  const handleSaveNickname = () => {
    const error = validateUsername({
      candidate: draftNickname,
      currentUsername: nickname,
      currentBrand: brand.id,
    })
    setNicknameError(error)
    if (error) return

    setNickname(brand.id, draftNickname)
    setIsEditingNickname(false)
    playAppSound('ui.cta')
  }

  const handleDraftNicknameChange = (nextNickname: string) => {
    setDraftNickname(nextNickname)
    setNicknameError(null)
  }

  const handleEditNickname = () => {
    setDraftNickname(nickname)
    setIsEditingNickname(true)
    setNicknameError(null)
  }

  const handleToggleFramePicker = () => {
    setIsFramePickerOpen((open) => !open)
    playAppSound('ui.cta')
  }

  const handleOpenFavorites = () => {
    playAppSound('ui.cta')
    void navigate({
      pathname: favoriteCount > 0 ? '/games/slots/favorites' : '/games/slots/best-for-you',
      search: buildBrandSearch(brand.id),
    })
  }

  const handleOpenRecent = () => {
    playAppSound('ui.cta')
    if (lastGame) {
      void navigate(buildGameRoute(lastGame.game.code, brand.id))
      return
    }

    if (activityHints.nextGame) {
      void navigate(buildGameRoute(activityHints.nextGame.code, brand.id))
      return
    }

    void navigate({ pathname: '/games/slots', search: buildBrandSearch(brand.id) })
  }

  const handleOpenCollections = () => {
    playAppSound('ui.cta')
    void navigate({ pathname: '/albums', search: buildBrandSearch(brand.id) })
  }

  const handleOpenAccountStatus = () => {
    playAppSound('ui.cta')
    void navigate({ pathname: '/profile', search: buildAccountSectionSearch(brand.id) })
  }

  const basicsClassName = isBadgeFirst
    ? 'profile-gamification__basics profile-gamification__basics--compact'
    : 'profile-gamification__basics'

  return (
    <MotionEl.section
      className='profile-gamification'
      data-testid='player-identity-card'
      aria-label='Player identity and collection profile'
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.08 : 0.22, ease: 'easeOut' }}
    >
      <ProfileIdentityHero
        avatarSrc={avatarSrc}
        defaultNickname={defaultNickname}
        draftNickname={draftNickname}
        equippedFrame={equippedFrame}
        facts={facts}
        isEditingNickname={isEditingNickname}
        nickname={nickname}
        nicknameError={nicknameError}
        onDraftNicknameChange={handleDraftNicknameChange}
        onEditNickname={handleEditNickname}
        onSaveNickname={handleSaveNickname}
      />

      <AchievementPreview brandId={brand.id} />

      <ProfileShowcaseLoadout
        onOpenFramePicker={() => {
          setIsFramePickerOpen(true)
        }}
      />

      <ProfileFramePanel
        avatarSrc={avatarSrc}
        equippedFrame={equippedFrame}
        equippedFrameLabel={equippedFrameLabel}
        frameProgressLabel={frameProgressLabel}
        isBadgeFirst={isBadgeFirst}
        isOpen={isFramePickerOpen}
        onToggle={handleToggleFramePicker}
        prefersReducedMotion={prefersReducedMotion}
        unlockedFrames={unlockedFrames}
      />

      <div className={basicsClassName} data-testid='profile-basics'>
        {isBadgeFirst ? (
          <>
            <ProfileActionRow
              actionTestId='profile-next-up-open'
              icon={<ShieldCheck size={16} />}
              title='Next up'
              value='Verify profile'
              meta='Unlock Free SC redemptions'
              actionLabel='Verify'
              tone='primary'
              onAction={handleOpenAccountStatus}
            />
            <div className='profile-gamification__info-list' aria-label='Profile signals'>
              <ProfileInfoRow
                icon={<ShieldCheck size={16} />}
                title='Account status'
                value='Pending checks'
                meta='Verification'
              />
              <ProfileInfoRow
                icon={<Heart size={16} />}
                title='Favorite games'
                value={favoriteBadgeFirstValue}
                meta={favoriteCount > 0 ? favoriteMeta : 'Suggested games'}
              />
              <ProfileInfoRow
                icon={<History size={16} />}
                title='Recently played'
                value={recentValue}
                meta={recentMeta}
              />
            </div>
          </>
        ) : null}

        {!isBadgeFirst ? (
          <ProfileActionRow
            actionTestId='profile-collections-open'
            icon={<Library size={16} />}
            title='Collections'
            value={`${String(collectionPercent)}% album`}
            meta={`${String(albumProgress.totalOwned)} of ${String(albumProgress.totalCards)} cards`}
            actionLabel='Collections'
            onAction={handleOpenCollections}
          />
        ) : null}

        {!isBadgeFirst ? (
          <ProfileActionRow
            actionTestId='profile-account-status-open'
            icon={<ShieldCheck size={16} />}
            title='Prize trail'
            value='Free SC redemption'
            meta='Verify once to cash out prizes'
            actionLabel='Trail'
            onAction={handleOpenAccountStatus}
          />
        ) : null}

        {!isBadgeFirst ? (
          <>
            <ProfileActionRow
              actionTestId='profile-favorites-open'
              className='profile-gamification__action-row--favorites'
              icon={<Heart size={16} />}
              title='Favorite games'
              value={favoriteValue}
              meta={favoriteMeta}
              actionLabel={favoriteCount > 0 ? 'Open' : 'Browse'}
              onAction={handleOpenFavorites}
            />

            <ProfileActionRow
              actionTestId='profile-recent-open'
              icon={<History size={16} />}
              title='Recently played'
              value={recentValue}
              meta={recentMeta}
              actionLabel={lastGame ? 'Resume' : 'Play'}
              onAction={handleOpenRecent}
            />
          </>
        ) : null}
      </div>
    </MotionEl.section>
  )
}
