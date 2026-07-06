import { useEffect } from 'react'
import { useBrandId } from '@/app/brands'
import { useLotteryStore } from '@/app/stores/features/useLotteryStore'
import { useStreakShieldGate } from '@/app/stores/features/prototypes/useStreakShieldStore'

/**
 * Hosts app-domain lifecycle effects that must run for the mounted app runtime.
 *
 * @returns Null because runtime effects do not render UI.
 */
export function AppRuntimeEffects() {
  const brandId = useBrandId()
  const initializeLottery = useLotteryStore((state) => state.initialize)
  const cleanupLottery = useLotteryStore((state) => state.cleanup)

  useStreakShieldGate(brandId)

  useEffect(() => {
    initializeLottery()

    return () => {
      cleanupLottery()
    }
  }, [initializeLottery, cleanupLottery])

  return null
}
