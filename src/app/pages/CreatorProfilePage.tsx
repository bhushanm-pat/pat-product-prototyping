/**
 * CreatorProfilePage
 *
 * Creator profile/dashboard page for PlayFame web (web-only feature, not on native).
 * This is a CREATOR MANAGEMENT page for logged-in creators to manage their profile.
 *
 * PRODUCTION REFERENCES:
 * - frontend/b2-playfame-ui/app/[locale]/(pages)/(creator)/creator/[handle]/(pages)/profile/page.tsx
 * - frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorProfilePage/
 * - frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorProfilePage/CreatorProfilePage.module.scss
 *
 * Features (from production):
 * - Banner image with upload button
 * - Avatar with upload button
 * - Display name, handle, description
 * - Action buttons (Edit Description, Preview Profile, Preview Stream)
 * - Test Mode Switcher
 * - Profile Stats (Followers, Referrals, Referral Link with copy)
 * - Earnings Section (conditional)
 * - Stream Keys Accordion (conditional on creatorLiveStreamEnabled)
 * - Livestream Accordion (conditional on creatorLiveStreamEnabled)
 * - Giveaway Button
 */

import { BottomNavigation, type BottomNavItem } from '@/app/components/layout/BottomNavigation'
import { Header } from '@/app/components/layout/Header'
import { PageShell } from '@/app/components/layout/PageShell'
import { SidebarDrawer } from '@/app/components/layout/SidebarDrawer'
import { CreatorProfileStats } from '@/app/components/profile/CreatorProfileStats/CreatorProfileStats'
import { ImageUploadButton } from '@/app/components/profile/ImageUploadButton/ImageUploadButton'
import { Accordion } from '@/app/components/ui'
import { DealHistoryDialog } from '@/app/components/dialogs/DealHistoryDialog/DealHistoryDialog'
import { getCreatorByHandle, mockPurchasesByDay } from '@/app/data/creatorProfileData'
import { useSidebarState } from '@/app/stores/core/useUIStore'
import { useCreatorMode } from '@/app/stores/features/useCreatorStore'
import { StandardACHPaymentSection } from '@/app/components/profile/PaymentSection/StandardACHPaymentSection'
import '@/app/styles/creator/creator-profile.css'
import { calculateMonthlyEarnings, formatCurrency } from '@/app/utils/creatorEarnings'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { logger } from '@/shared/logger'
import { sx } from '@/shared/utils/sx'
import {
  EarningsSection,
  GiveawayButton,
  LivestreamAccordion,
  ProfileHeader,
  StreamKeysAccordion,
  TestModeSwitcher,
} from './CreatorProfilePageSections'

/* -----------------------------------------------------------------------------
 * Main Page Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Creator Profile Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CreatorProfilePage() {
  const navigate = useNavigate()
  const { handle = 'me' } = useParams<{ handle: string }>()
  const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebarState()
  const isCreatorMode = useCreatorMode()

  // Get creator data by handle
  const creator = getCreatorByHandle(handle)

  const [isDealHistoryOpen, setIsDealHistoryOpen] = useState(false)

  // Compute estimated earnings from deal history + mock purchase data
  const { earnings: computedEarnings, monthLabel } = useMemo(() => {
    const now = new Date()
    const label = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    if (!creator?.dealHistory || creator.dealId == null || creator.dealId < 1) {
      return { earnings: '0.00', monthLabel: label }
    }
    const amount = calculateMonthlyEarnings(creator.dealHistory, mockPurchasesByDay)
    return { earnings: formatCurrency(amount), monthLabel: label }
  }, [creator])

  // Bottom navigation items matching native PlayFame CustomTabBar
  const bottomNavItems = useMemo<BottomNavItem[]>(
    () => [
      {
        icon: <img src='/assets/images/icons/lobby.svg' alt='' />,
        label: 'Lobby',
        onClick: () => void navigate('/'),
      },
      {
        icon: <img src='/assets/images/icons/megaphone.svg' alt='' />,
        label: 'Promotions',
        onClick: () => void navigate('/promotions/welcome'),
      },
      {
        type: 'cta' as const,
        label: 'Get Coins',
        onClick: () => void navigate('/shop'),
      },
      {
        icon: <img src='/assets/images/icons/notifications.svg' alt='' />,
        label: 'Notifications',
        badge: 3,
      },
      {
        type: 'burger' as const,
        label: 'Menu',
        badge: 3,
        active: isSidebarOpen,
        onClick: toggleSidebar,
      },
    ],
    [navigate, isSidebarOpen, toggleSidebar],
  )

  // Mock handlers
  const handleEditDescription = () => {
    logger.warn('[Mock] Edit description dialog would open')
  }

  const handleBannerUpload = () => {
    logger.warn('[Mock] Banner upload dialog would open')
  }

  // Handle case where creator is not found or not logged in
  if (!creator) {
    return (
      <>
        <PageShell header={<Header scrolled />} navigation={<BottomNavigation items={bottomNavItems} />} navOffset>
          <div className='creator-profile-page'>
            <div className='creator-loader-container'>
              <p style={sx({ color: 'var(--creator-base50)' })}>Creator profile not found or you are not logged in.</p>
            </div>
          </div>
        </PageShell>
        <SidebarDrawer />
      </>
    )
  }

  return (
    <>
      <PageShell header={<Header scrolled />} navigation={<BottomNavigation items={bottomNavItems} />} navOffset>
        <div className='creator-profile-page'>
          {/* Banner Container - matches .userBannerContainer */}
          <div className='creator-banner-container'>
            <img
              src={creator.bannerImageUrl ?? '/assets/images/creators/profile-banner.webp'}
              alt={`${creator.displayName}'s banner`}
              className='creator-banner-image'
            />
            <ImageUploadButton
              data-testid='creator-profile-page-banner-upload'
              label='Upload banner'
              className='creator-banner-upload'
              onClick={handleBannerUpload}
            />
          </div>

          {/* Profile Info Container - matches .profileInfoContainer */}
          <div className='creator-profile-info-container'>
            <div className='creator-profile-info'>
              {/* Profile Header */}
              <ProfileHeader
                creator={creator}
                canUploadAvatar={isCreatorMode}
                onEditDescription={handleEditDescription}
              />

              {/* Single column layout on mobile */}
              <div className='creator-column'>
                <TestModeSwitcher />
                <CreatorProfileStats creator={creator} />
                {creator.dealId !== undefined && creator.dealId >= 1 && (
                  <EarningsSection
                    earnings={computedEarnings}
                    monthLabel={monthLabel}
                    onViewHistory={() => {
                      setIsDealHistoryOpen(true)
                    }}
                  />
                )}
                {/* Payment Section (Standard ACH) - uses shared useBankAccountStore for persistence */}
                <Accordion title='Payment' description='Bank account for receiving creator earnings'>
                  <StandardACHPaymentSection hideHeader />
                </Accordion>
                <GiveawayButton />
                <StreamKeysAccordion />
                <LivestreamAccordion />
              </div>
            </div>
          </div>
        </div>
      </PageShell>

      <SidebarDrawer />

      {creator.dealId !== undefined && creator.dealId >= 1 && (
        <DealHistoryDialog
          isOpen={isDealHistoryOpen}
          onClose={() => {
            setIsDealHistoryOpen(false)
          }}
          dealHistory={creator.dealHistory ?? []}
        />
      )}
    </>
  )
}

export default CreatorProfilePage
