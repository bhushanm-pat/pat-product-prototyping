import type { ReactNode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Creator } from '@/app/types/creator'
import { CreatorProfilePage } from '../CreatorProfilePage'
import { m as MotionEl } from 'motion/react'

const mockState = vi.hoisted(() => ({
  creator: null as Creator | null,
  navigate: vi.fn(),
  dealHistoryDialogCalls: vi.fn(),
}))

function createCreator(overrides: Partial<Creator> = {}): Creator {
  return {
    code: 'creator-1',
    handle: '@creator',
    displayName: 'Creator One',
    description: 'Creator description',
    avatarImageUrl: null,
    bannerImageUrl: null,
    dealId: 1,
    dealHistory: [
      {
        id: 'deal-1',
        startDate: '2026-02-01',
        endDate: null,
        revSharePercent: 15,
        fixedFee: 600,
      },
    ],
    ...overrides,
  }
}

vi.mock('@/app/components/layout/PageShell', () => ({
  PageShell: ({ children }: { children: ReactNode }) => <div data-testid='page-shell'>{children}</div>,
}))

vi.mock('@/app/components/layout/Header', () => ({
  Header: () => <div data-testid='header' />,
}))

vi.mock('@/app/components/layout/BottomNavigation', () => ({
  BottomNavigation: () => <div data-testid='bottom-navigation' />,
}))

vi.mock('@/app/components/layout/SidebarDrawer', () => ({
  SidebarDrawer: () => <div data-testid='sidebar-drawer' />,
}))

vi.mock('@/app/components/profile/CreatorProfileStats/CreatorProfileStats', () => ({
  CreatorProfileStats: () => <div data-testid='creator-profile-stats' />,
}))

vi.mock('@/app/components/profile/ImageUploadButton/ImageUploadButton', () => ({
  ImageUploadButton: ({ label, onClick }: { label: string; onClick: () => void }) => (
    <MotionEl.button type='button' onClick={onClick}>
      {label}
    </MotionEl.button>
  ),
}))

vi.mock('@/app/components/ui', () => ({
  Accordion: ({ title, children }: { title: string; children: ReactNode }) => (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  ),
  AvatarEdit: () => <div data-testid='avatar-edit' />,
  Button: ({ children, onClick }: { children: ReactNode; onClick?: () => void }) => (
    <MotionEl.button type='button' onClick={onClick}>
      {children}
    </MotionEl.button>
  ),
}))

vi.mock('@/app/components/dialogs/DealHistoryDialog/DealHistoryDialog', () => ({
  DealHistoryDialog: ({ isOpen, dealHistory }: { isOpen: boolean; dealHistory: Array<{ id: string }> }) => {
    mockState.dealHistoryDialogCalls({ isOpen, dealHistory })
    if (!isOpen) return null
    return <div data-testid='deal-history-dialog-probe'>dealHistory:{dealHistory.length}</div>
  },
}))

vi.mock('@/app/data/creatorProfileData', () => ({
  getCreatorByHandle: () => mockState.creator,
  mockPurchasesByDay: {
    '2026-02-01': 1000,
  },
}))

vi.mock('@/app/stores/features/useCreatorStore', () => ({
  useCreatorMode: () => true,
}))

vi.mock('@/app/stores/core/useUIStore', () => ({
  useSidebarState: () => ({ isOpen: false, toggle: vi.fn() }),
}))

vi.mock('@/app/components/profile/PaymentSection/StandardACHPaymentSection', () => ({
  StandardACHPaymentSection: () => <div data-testid='bank-management' />,
}))

vi.mock('@/app/utils/creatorEarnings', () => ({
  calculateMonthlyEarnings: () => 3214.29,
  formatCurrency: (amount: number) => amount.toFixed(2),
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockState.navigate,
    useParams: () => ({ handle: 'me' }),
  }
})

describe('CreatorProfilePage', () => {
  beforeEach(() => {
    mockState.creator = createCreator()
    mockState.navigate.mockReset()
    mockState.dealHistoryDialogCalls.mockReset()
  })

  it('links "How to get paid?" to the creator payment support destination', () => {
    render(<CreatorProfilePage />)

    expect(screen.getByRole('link', { name: 'How to get paid?' })).toHaveAttribute('href', '/creators/how-to-payment')
  })

  it('opens deal history dialog even when creator has no deal periods', () => {
    mockState.creator = createCreator({ dealHistory: [] })

    render(<CreatorProfilePage />)
    fireEvent.click(screen.getByRole('button', { name: 'View Deal History' }))

    expect(screen.getByTestId('deal-history-dialog-probe')).toHaveTextContent('dealHistory:0')
  })
})
