import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

import { BottomNavigation, type BottomNavItem } from '@/app/components/layout/BottomNavigation'
import { Header } from '@/app/components/layout/Header'
import { PageShell } from '@/app/components/layout/PageShell'
import { SidebarDrawer } from '@/app/components/layout/SidebarDrawer'
import type { BrandPageShellSlotProps } from '@/app/brands/_slotTypes'
import { useSidebarState } from '@/app/stores/core/useUIStore'

/**
 * Renders the Play Fame Page Shell mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PlayFamePageShell({
  children,
  title,
  showBack = true,
  playfameHeader = 'title',
  rightElement,
  activeNav,
}: BrandPageShellSlotProps) {
  const navigate = useNavigate()
  const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebarState()

  const bottomNavItems = useMemo<BottomNavItem[]>(
    () => [
      {
        icon: <img src='/assets/images/icons/lobby.svg' alt='' />,
        label: 'Lobby',
        onClick: () => {
          void navigate('/')
        },
      },
      {
        icon: <img src='/assets/images/icons/megaphone.svg' alt='' />,
        label: 'Promotions',
        active: activeNav === 'promotions',
        onClick: () => {
          void navigate('/promotions/welcome')
        },
      },
      {
        type: 'cta' as const,
        label: 'Get Coins',
        onClick:
          activeNav === 'shop'
            ? undefined
            : () => {
                void navigate('/shop')
              },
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
    [activeNav, isSidebarOpen, navigate, toggleSidebar],
  )

  const header =
    playfameHeader === 'none' ? undefined : playfameHeader === 'default' || !title ? (
      <Header scrolled />
    ) : (
      <Header scrolled title={title} showBack={showBack} rightElement={rightElement} />
    )

  return (
    <>
      <PageShell header={header} navigation={<BottomNavigation items={bottomNavItems} />} navOffset>
        {children}
      </PageShell>
      <SidebarDrawer />
    </>
  )
}

export default PlayFamePageShell
