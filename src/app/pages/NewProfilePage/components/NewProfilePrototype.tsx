import type { CommunicationPreferences } from '@/app/components/profile/CommunicationPrefsSection/CommunicationPrefsSection'
import { Button, Pressable, TabSlider } from '@/app/components/ui'
import { useBrandId } from '@/app/brands'
import { ChevronLeft } from 'lucide-react'
import {
  DEFAULT_AVATAR_ID,
  DEFAULT_AVATAR_SRC,
  findAvatarOptionById,
  useResolvableAvatarSets,
  type AvatarOption,
} from '@/app/data/userAvatarPresets'
import { getLevelByXP } from '@/app/data/loyaltyLevels'
import { LoyaltySidebarWidget } from '@/app/components/layout/LoyaltySidebarWidget'
import { useLoyaltyData } from '@/app/stores/features/useLoyaltyStore'
import { useUserAvatarData } from '@/app/stores/features/useUserAvatarStore'
import { useIsFeatureAvailable } from '@/app/brands'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfileDeepLinkData } from '@/app/stores/profile/useProfileDeepLinkStore'
import { getComplianceActions, type ComplianceProgress } from '../lib/profileLogic'
import { ACCOUNT_TARGET_SECTIONS, type AccountTargetSection } from '../lib/profileSections'
import {
  ACCOUNT_TABS,
  ACHIEVEMENT_DISPLAY_COUNT,
  INITIAL_BLOCKED_USERS,
  OTHER_USER_PROFILE,
  USERNAME_STORAGE_KEY,
  COMM_PREFS_STORAGE_KEY,
  type BlockedUser,
  type NewProfileTab,
  type PublicProfileData,
} from './profileTypes'
import {
  buildOwnerAchievements,
  buildReadOnlyAchievements,
  getAchievementBadgeImageSources,
  getFollowedCreators,
  getMostLikedGames,
  isAccountTargetSection,
  resolveInitialCommunicationPrefs,
  resolveInitialUsername,
} from './profileHelpers'
import { AchievementDetailModal } from './AchievementDetailModal'
import { OtherUserProfileModal } from './OtherUserProfileModal'
import { GamesRow, CreatorRow } from './CreatorRow'
import { ProfileHeaderCard } from './ProfileHeaderCard'
import { AccountTabPanel } from './AccountTabPanel'

function createAccountSectionRefMap(): Record<AccountTargetSection, HTMLDivElement | null> {
  return Object.fromEntries(ACCOUNT_TARGET_SECTIONS.map((section) => [section, null])) as Record<
    AccountTargetSection,
    HTMLDivElement | null
  >
}

/**
 * Renders the New Profile Prototype mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function NewProfilePrototype() {
  const navigate = useNavigate()
  const brandId = useBrandId()
  const { requestedSection, isGuest } = useProfileDeepLinkData()
  const { selectedAvatarId, uploadedAvatars, unlockedAvatarIds } = useUserAvatarData()
  const { xp } = useLoyaltyData()
  const hasCreators = useIsFeatureAvailable('creators-swimlane')

  const currentLevel = useMemo(() => getLevelByXP(xp), [xp])

  const [activeTab, setActiveTab] = useState<NewProfileTab>('me')
  const [username, setUsername] = useState(() => resolveInitialUsername(brandId))
  const [isOtherUserModalOpen, setIsOtherUserModalOpen] = useState(false)
  const [isOwnProfilePreview, setIsOwnProfilePreview] = useState(false)
  const [selectedOwnerAchievementId, setSelectedOwnerAchievementId] = useState<string | null>(null)
  const [selectedViewerAchievementId, setSelectedViewerAchievementId] = useState<string | null>(null)
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false)
  const [dailyStreakProgress] = useState(7)
  const [communicationPrefs, setCommunicationPrefs] = useState<CommunicationPreferences>(
    resolveInitialCommunicationPrefs,
  )
  const [pendingAccountTarget, setPendingAccountTarget] = useState<AccountTargetSection | null>(null)
  const [complianceProgress, setComplianceProgress] = useState<ComplianceProgress>({
    idVerification: 'required',
    addressVerification: 'required',
    paymentMethodVerification: 'required',
    documentUpload: 'required',
  })

  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>(INITIAL_BLOCKED_USERS)

  const [isLoggedIn] = useState(() => !isGuest)

  const accountSectionRef = useRef<Record<AccountTargetSection, HTMLDivElement | null>>(createAccountSectionRefMap())

  const uploadedAvatarOptions = useMemo<AvatarOption[]>(
    () =>
      uploadedAvatars.map((avatar) => ({
        id: avatar.id,
        label: avatar.label,
        src: avatar.src,
      })),
    [uploadedAvatars],
  )

  const avatarSets = useResolvableAvatarSets(uploadedAvatarOptions, unlockedAvatarIds)
  const activeAvatarOption =
    findAvatarOptionById(avatarSets, selectedAvatarId) ?? findAvatarOptionById(avatarSets, DEFAULT_AVATAR_ID)
  const activeSelectableAvatar = activeAvatarOption?.locked
    ? findAvatarOptionById(avatarSets, DEFAULT_AVATAR_ID)
    : activeAvatarOption
  const activeAvatarSrc = activeSelectableAvatar?.src ?? DEFAULT_AVATAR_SRC

  const achievementBadgeImageSources = useMemo(() => getAchievementBadgeImageSources(ACHIEVEMENT_DISPLAY_COUNT), [])
  const mostLikedGames = useMemo(() => getMostLikedGames(16), [])
  const followedCreators = useMemo(() => getFollowedCreators(16), [])

  const accountIsVerified = useMemo(
    () =>
      complianceProgress.idVerification === 'verified' &&
      complianceProgress.addressVerification === 'verified' &&
      complianceProgress.paymentMethodVerification === 'verified' &&
      complianceProgress.documentUpload === 'uploaded',
    [complianceProgress],
  )

  const ownerAchievements = useMemo(
    () =>
      buildOwnerAchievements(
        accountIsVerified,
        newsletterSubscribed,
        dailyStreakProgress,
        achievementBadgeImageSources,
      ),
    [accountIsVerified, newsletterSubscribed, dailyStreakProgress, achievementBadgeImageSources],
  )

  const viewerAchievements = useMemo(() => buildReadOnlyAchievements(ownerAchievements), [ownerAchievements])

  const complianceActions = useMemo(() => getComplianceActions(complianceProgress), [complianceProgress])
  const primaryComplianceAction = complianceActions.length > 0 ? complianceActions[0] : null

  const ownerSelectedAchievement = useMemo(
    () => ownerAchievements.find((achievement) => achievement.id === selectedOwnerAchievementId) ?? null,
    [ownerAchievements, selectedOwnerAchievementId],
  )

  const viewerSelectedAchievement = useMemo(
    () => viewerAchievements.find((achievement) => achievement.id === selectedViewerAchievementId) ?? null,
    [viewerAchievements, selectedViewerAchievementId],
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(USERNAME_STORAGE_KEY, username)
  }, [username])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(COMM_PREFS_STORAGE_KEY, JSON.stringify(communicationPrefs))
  }, [communicationPrefs])

  useEffect(() => {
    if (isAccountTargetSection(requestedSection)) {
      setActiveTab('account')
      setPendingAccountTarget(requestedSection)
    }
  }, [requestedSection])

  useEffect(() => {
    if (activeTab !== 'account' || !pendingAccountTarget) return
    accountSectionRef.current[pendingAccountTarget]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setPendingAccountTarget(null)
  }, [activeTab, pendingAccountTarget])

  const jumpToAccountSection = useCallback((target: AccountTargetSection) => {
    setActiveTab('account')
    setPendingAccountTarget(target)
  }, [])

  const handleUnblock = useCallback((userId: string) => {
    setBlockedUsers((previous) => previous.filter((user) => user.id !== userId))
  }, [])

  if (!isLoggedIn) {
    return (
      <div className='new-profile-page'>
        <section className='new-profile-access-required'>
          <h2>Log in required</h2>
          <p>To view profile and account settings, please sign in.</p>
        </section>
      </div>
    )
  }

  return (
    <div data-testid='profile-page' className='new-profile-page'>
      <div className='new-profile-page-title'>
        <Pressable
          data-testid='new-profile-prototype-go-back'
          className='new-profile-page-title__back'
          aria-label='Go back'
          onClick={() => {
            void navigate(-1)
          }}
        >
          <ChevronLeft size={20} aria-hidden='true' />
        </Pressable>
        <h1 className='new-profile-page-title__text'>My Profile</h1>
      </div>
      <div className='new-profile-layout'>
        {primaryComplianceAction && (
          <section data-testid='profile-compliance-card' className='new-profile-compliance-card'>
            <div className='new-profile-compliance-copy'>
              <h2 className='new-profile-compliance-title'>{primaryComplianceAction.title}</h2>
              <p className='new-profile-compliance-text'>{primaryComplianceAction.description}</p>
            </div>
            <Button
              data-testid='new-profile-prototype-jump-to-account-section'
              variant='action'
              size='sm'
              onClick={() => {
                jumpToAccountSection(primaryComplianceAction.targetSection)
              }}
            >
              {primaryComplianceAction.ctaLabel}
            </Button>
          </section>
        )}

        <section data-testid='profile-tabs-card' className='new-profile-tabs-card'>
          <TabSlider
            tabs={ACCOUNT_TABS}
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab)
            }}
            tabListLabel='Profile tabs'
            className='new-profile-tab-slider'
            getPanelId={(tab) => `new-profile-panel-${tab}`}
          />
        </section>

        {activeTab === 'me' && (
          <section
            data-testid='new-profile-prototype-tabpanel'
            id='new-profile-panel-me'
            role='tabpanel'
            aria-labelledby='new-profile-tab-me'
          >
            <div data-testid='profile-me-panel' className='new-profile-panel-grid'>
              <ProfileHeaderCard
                username={username}
                onUsernameChange={setUsername}
                accountIsVerified={accountIsVerified}
                newsletterSubscribed={newsletterSubscribed}
                onToggleNewsletter={() => {
                  setNewsletterSubscribed((previous) => !previous)
                }}
                onViewPublicProfile={() => {
                  setIsOwnProfilePreview(true)
                  setIsOtherUserModalOpen(true)
                }}
                onViewOtherUserProfile={() => {
                  setIsOwnProfilePreview(false)
                  setIsOtherUserModalOpen(true)
                }}
                jumpToAccountSection={jumpToAccountSection}
              />

              <LoyaltySidebarWidget className='new-profile-loyalty-widget' />

              <GamesRow title='Most Played Games' entries={mostLikedGames} />
              {hasCreators && (
                <CreatorRow title='Creators Followed' entries={followedCreators} showFollowAction={true} />
              )}
            </div>
          </section>
        )}

        {activeTab === 'account' && (
          <AccountTabPanel
            complianceProgress={complianceProgress}
            onComplianceProgressChange={setComplianceProgress}
            communicationPrefs={communicationPrefs}
            onCommunicationPrefsChange={setCommunicationPrefs}
            blockedUsers={blockedUsers}
            onUnblock={handleUnblock}
            accountSectionRef={accountSectionRef}
          />
        )}
      </div>

      <AchievementDetailModal
        isOpen={Boolean(ownerSelectedAchievement)}
        achievement={ownerSelectedAchievement}
        ownerContext={true}
        onClose={() => {
          setSelectedOwnerAchievementId(null)
        }}
        onGoToSettings={jumpToAccountSection}
      />

      <OtherUserProfileModal
        isOpen={isOtherUserModalOpen}
        onClose={() => {
          setIsOtherUserModalOpen(false)
        }}
        profile={
          isOwnProfilePreview
            ? ({
                ...OTHER_USER_PROFILE,
                avatarSrc: activeAvatarSrc,
                username,
                loyaltyLevelName: currentLevel.name,
                loyaltyLevelIcon: currentLevel.icon,
              } satisfies PublicProfileData)
            : ({
                ...OTHER_USER_PROFILE,
                loyaltyLevelName: currentLevel.name,
                loyaltyLevelIcon: currentLevel.icon,
              } satisfies PublicProfileData)
        }
        isOwnProfile={isOwnProfilePreview}
        isChatBlocked={blockedUsers.some((u) => u.username === OTHER_USER_PROFILE.username)}
        onToggleChatBlock={() => {
          setBlockedUsers((previous) => {
            const existing = previous.find((u) => u.username === OTHER_USER_PROFILE.username)
            if (existing) {
              return previous.filter((u) => u.id !== existing.id)
            }
            return [...previous, { id: `u-${OTHER_USER_PROFILE.username}`, username: OTHER_USER_PROFILE.username }]
          })
        }}
      />

      <AchievementDetailModal
        isOpen={Boolean(viewerSelectedAchievement)}
        achievement={viewerSelectedAchievement}
        ownerContext={false}
        onClose={() => {
          setSelectedViewerAchievementId(null)
        }}
        onGoToSettings={jumpToAccountSection}
      />
    </div>
  )
}

export default NewProfilePrototype
