import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { useBrandId } from '@/app/brands'
import { useWalletBalance } from '@/app/stores/core/useWalletStore'
import { usePlayPaceActions } from '@/app/stores/features/prototypes/usePlayPaceStore'

/** Records current-visit route and wallet facts for Play Pace. */
export function usePlayPaceTracking() {
  const brandId = useBrandId()
  const location = useLocation()
  const wallet = useWalletBalance()
  const { recordRoute, syncWallet } = usePlayPaceActions()

  useEffect(() => {
    recordRoute(brandId, location.pathname)
  }, [brandId, location.pathname, recordRoute])

  useEffect(() => {
    syncWallet(brandId, wallet)
  }, [brandId, syncWallet, wallet])
}
