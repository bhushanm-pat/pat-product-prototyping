import { useEffect } from 'react'
import { ChevronRight, Shield } from 'lucide-react'
import { m as MotionEl } from 'motion/react'

import { ProfileTabs } from '@/app/components/profile/ProfileTabs/ProfileTabs'
import { MBPageLayout } from '@/app/components/layout/megabonanza/MBPageLayout'
import { useProfileDeepLinkActions } from '@/app/stores/profile/useProfileDeepLinkStore'
import { MegaBonanzaProfileMe } from './MegaBonanzaProfileMe'
import { MegaBonanzaProfileAccount } from './MegaBonanzaProfileAccount'

/**
 * MegaBonanza logged-in SC-mode profile baseline.
 *
 * The "Me" tab is the shippable MVP; the "Account" tab is a 1:1 mirror of the
 * production web-megabonanza My Profile page content.
 *
 * @returns MegaBonanza profile page slot content
 *
 * @example
 * ```tsx
 * <MegaBonanzaProfilePage />
 * ```
 */
export function MegaBonanzaProfilePage() {
  const { setRequestedSection } = useProfileDeepLinkActions()

  // The Me-tab verify tile sets account-section intent to switch tabs; clear it
  // on leave so returning to the profile lands on Me rather than Account.
  useEffect(
    () => () => {
      setRequestedSection(null)
    },
    [setRequestedSection],
  )

  return (
    <MBPageLayout title='Profile' showBack>
      <div className='profile-page mb-profile-page'>
        <MotionEl.button
          type='button'
          className='mb-profile-verify'
          data-testid='mb-profile-verify-identity'
          whileTap={{ scale: 0.99 }}
          onClick={() => {
            setRequestedSection('verification-status')
          }}
        >
          <span className='mb-profile-verify__icon' aria-hidden='true'>
            <Shield size={22} />
          </span>
          <span className='mb-profile-verify__copy'>
            <strong>Verify your identity</strong>
            <span>Finish your account checks to unlock SC prize redemptions.</span>
          </span>
          <ChevronRight size={20} aria-hidden='true' className='mb-profile-verify__chevron' />
        </MotionEl.button>

        <ProfileTabs
          tabs={[
            {
              id: 'me',
              label: 'Me',
              panel: (
                <div className='profile-page__me-panel'>
                  <MegaBonanzaProfileMe />
                </div>
              ),
            },
            {
              id: 'account',
              label: 'Account',
              panel: (
                <div className='profile-page__account-panel'>
                  <MegaBonanzaProfileAccount />
                </div>
              ),
            },
          ]}
        />
      </div>
    </MBPageLayout>
  )
}

export default MegaBonanzaProfilePage
