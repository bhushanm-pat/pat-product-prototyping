import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

import { useInboxActions } from '@/app/stores/features/useInboxStore'

/** Action handlers shared by B2 chrome controls. */
export interface B2ChromeActions {
  /** Opens the B2 brand coin shop route from chrome buttons. */
  handleGetCoins: () => void
  /** Opens the shared inbox from B2 notification controls. */
  handleNotifications: () => void
  /** Opens the B2 search route from chrome search controls. */
  handleSearch: () => void
}

/**
 * Provides shared B2 chrome navigation and inbox actions.
 *
 * @returns Stable handlers for get-coins, notifications, and search controls.
 */
export function useB2ChromeActions(): B2ChromeActions {
  const navigate = useNavigate()
  const { openInbox } = useInboxActions()

  const handleGetCoins = useCallback(() => {
    void navigate('/gold-coins')
  }, [navigate])

  const handleNotifications = useCallback(() => {
    openInbox()
  }, [openInbox])

  const handleSearch = useCallback(() => {
    void navigate('/search')
  }, [navigate])

  return { handleGetCoins, handleNotifications, handleSearch }
}
