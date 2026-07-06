import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useBrandStore } from '@/app/brands'
import { AceProfilePage } from '@/app/brands/ace/slots/AceProfilePage'
import { MegaBonanzaProfilePage } from '@/app/brands/megabonanza/slots/MegaBonanzaProfilePage'
import { JackpotaProfilePage } from '@/app/brands/jackpota/slots/JackpotaProfilePage'
import { SpindooProfilePage } from '@/app/brands/spindoo/slots/SpindooProfilePage'
import { ProfileTabs } from '@/app/components/profile/ProfileTabs/ProfileTabs'
import { useProfileDeepLinkStore } from '@/app/stores/profile/useProfileDeepLinkStore'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { renderWithProviders } from '@/tests/test-utils'

vi.mock('@/app/components/profile-gamification', () => ({
  PlayerIdentityCard: () => <section data-testid='player-identity-card'>Me gamification panel</section>,
}))

describe('brand profile tab model', () => {
  beforeEach(() => {
    window.localStorage.clear()
    useUIStore.getState().setSidebarOpen(false)
    useProfileDeepLinkStore.getState().reset()
  })

  it('renders the MegaBonanza MVP profile in Me with the verify tile routing into Account', async () => {
    useBrandStore.getState().setBrand('megabonanza')
    renderWithProviders(<MegaBonanzaProfilePage />)

    expect(screen.getByRole('tab', { name: 'Me' })).toHaveAttribute('aria-selected', 'true')

    // MVP Me essentials: identity, account-age + KYC badges, last-played row.
    expect(screen.getByTestId('mb-profile-me')).toBeInTheDocument()
    expect(screen.getByTestId('mb-profile-nickname')).toBeInTheDocument()
    expect(screen.getByTestId('mb-profile-badges')).toHaveTextContent('New member')
    expect(screen.getByTestId('mb-profile-badges')).toHaveTextContent('Unverified')
    expect(screen.getByText('Last played games')).toBeInTheDocument()

    // The gamified light-tower card is no longer part of the shippable MVP.
    expect(screen.queryByTestId('player-identity-card')).not.toBeInTheDocument()
    expect(screen.queryByText('Account ID')).not.toBeInTheDocument()

    // The verify-identity tile switches to the Account tab.
    fireEvent.click(screen.getByTestId('mb-profile-verify-identity'))

    expect(await screen.findByText('Account ID')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'true')
    await waitFor(() => {
      expect(screen.queryByTestId('mb-profile-me')).not.toBeInTheDocument()
    })
  })

  it('keeps Jackpota gamification in Me and old account settings in Account', async () => {
    useBrandStore.getState().setBrand('jackpota')
    renderWithProviders(<JackpotaProfilePage />)

    expect(screen.getByRole('tab', { name: 'Me' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByTestId('player-identity-card')).toBeInTheDocument()
    expect(screen.queryByText('Account ID')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'Account' }))

    expect(await screen.findByText('Account ID')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'true')
    await waitFor(() => {
      expect(screen.queryByTestId('player-identity-card')).not.toBeInTheDocument()
    })
  })

  it.each([
    {
      brandId: 'ace',
      ProfilePage: AceProfilePage,
      accountId: 'ace-97531',
      email: 'ava.sterling@example.com',
    },
    {
      brandId: 'spindoo',
      ProfilePage: SpindooProfilePage,
      accountId: 'spin-13579',
      email: 'sofia.calder@example.com',
    },
  ] as const)(
    'keeps $brandId gamification in Me and brand-specific account settings in Account',
    async ({ brandId, ProfilePage, accountId, email }) => {
      useBrandStore.getState().setBrand(brandId)
      renderWithProviders(<ProfilePage />)

      expect(screen.getByRole('tab', { name: 'Me' })).toHaveAttribute('aria-selected', 'true')
      expect(screen.getByTestId('player-identity-card')).toBeInTheDocument()
      expect(screen.queryByText('Account ID')).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('tab', { name: 'Account' }))

      expect(await screen.findByText('Account ID')).toBeInTheDocument()
      expect(screen.getByText(accountId)).toBeInTheDocument()
      expect(screen.queryByText('mock-sc-mode-user')).not.toBeInTheDocument()
      expect(screen.queryByText(/demo-user/i)).not.toBeInTheDocument()
      expect(screen.getByRole('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'true')
      fireEvent.click(screen.getByText('Personal Information'))

      expect(await screen.findByText(email)).toBeInTheDocument()
      expect(screen.queryByText('mock.user@example.test')).not.toBeInTheDocument()
      expect(screen.queryByText(/demo@/i)).not.toBeInTheDocument()
      await waitFor(() => {
        expect(screen.queryByTestId('player-identity-card')).not.toBeInTheDocument()
      })
    },
  )

  it.each([
    {
      brandId: 'megabonanza',
      ProfilePage: MegaBonanzaProfilePage,
      sections: [
        'Personal Information',
        'Social Connect',
        'Verification Status',
        'Payment Method Verification',
        'Change Password',
        'Document Upload',
        'Communication Preferences',
      ],
    },
    {
      brandId: 'ace',
      ProfilePage: AceProfilePage,
      sections: ['Social Accounts', 'Verification Status', 'Payment Method Verification', 'Document Upload'],
    },
    {
      brandId: 'spindoo',
      ProfilePage: SpindooProfilePage,
      sections: ['Social Accounts', 'Verification Status', 'Payment Method Verification', 'Document Upload'],
    },
    {
      brandId: 'jackpota',
      ProfilePage: JackpotaProfilePage,
      sections: ['Social Accounts', 'Verification Status', 'Payment Method Verification', 'Document Upload'],
    },
  ] as const)('aligns account status sections for $brandId', async ({ brandId, ProfilePage, sections }) => {
    useBrandStore.getState().setBrand(brandId)
    renderWithProviders(<ProfilePage />)

    fireEvent.click(screen.getByRole('tab', { name: 'Account' }))

    expect(await screen.findByText('Account ID')).toBeInTheDocument()
    for (const section of sections) {
      expect(screen.getByText(section)).toBeInTheDocument()
    }
  })

  it('opens Account tab when the profile section deep-link store carries account intent', () => {
    // The url-sync applier populates this store from the `section` URL param;
    // seed it directly here since this test renders ProfileTabs in isolation.
    useProfileDeepLinkStore.getState().setRequestedSection('verification-status')

    render(
      <MemoryRouter initialEntries={['/profile?b=megabonanza&section=verification-status']}>
        <LazyMotion features={domAnimation}>
          <ProfileTabs
            tabs={[
              { id: 'me', label: 'Me', panel: <section>Me panel</section> },
              { id: 'account', label: 'Account', panel: <section>Account panel</section> },
            ]}
          />
        </LazyMotion>
      </MemoryRouter>,
    )

    expect(screen.getByRole('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Account panel')).toBeInTheDocument()
    expect(screen.queryByText('Me panel')).not.toBeInTheDocument()
  })

  it('keeps the default tab when no section intent is present', () => {
    render(
      <MemoryRouter initialEntries={['/profile?b=megabonanza']}>
        <LazyMotion features={domAnimation}>
          <ProfileTabs
            tabs={[
              { id: 'me', label: 'Me', panel: <section>Me panel</section> },
              { id: 'account', label: 'Account', panel: <section>Account panel</section> },
            ]}
          />
        </LazyMotion>
      </MemoryRouter>,
    )

    expect(screen.getByRole('tab', { name: 'Me' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Me panel')).toBeInTheDocument()
    expect(screen.queryByText('Account panel')).not.toBeInTheDocument()
  })
})
