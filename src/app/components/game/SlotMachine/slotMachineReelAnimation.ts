import { useCallback, type Dispatch, type SetStateAction } from 'react'
import { SPIN_INTERVAL_MS } from './slotConfig'
import { generateRandomReel } from './slotEngine'
import type { SlotMachineTimerRefs } from './slotMachineControllerTimers'
import type { SlotGrid } from './slotTypes'

type StateSetter<T> = Dispatch<SetStateAction<T>>

interface UseSlotReelAnimationParams extends SlotMachineTimerRefs {
  setGrid: StateSetter<SlotGrid>
  setSpinningReels: StateSetter<boolean[]>
}

/**
 * Creates the per-reel animation callback used during a SlotMachine spin.
 *
 * @param params - Timer refs and state setters for grid and reel animation state.
 * @returns Async callback that resolves with the final symbols for one reel.
 */
export function useSlotReelAnimation({
  spinIntervalRef,
  spinTimeoutRef,
  isMountedRef,
  setGrid,
  setSpinningReels,
}: UseSlotReelAnimationParams): (
  reelIndex: number,
  duration: number,
  predeterminedResult?: string[],
) => Promise<string[]> {
  return useCallback(
    (reelIndex: number, duration: number, predeterminedResult?: string[]): Promise<string[]> => {
      return new Promise((resolve) => {
        setSpinningReels((prev) => {
          const next = [...prev]
          next[reelIndex] = true
          return next
        })

        const interval = setInterval(() => {
          setGrid((prevGrid) => {
            const newGrid = [...prevGrid]
            newGrid[reelIndex] = generateRandomReel()
            return newGrid
          })
        }, SPIN_INTERVAL_MS)
        spinIntervalRef.current[reelIndex] = interval

        const timeoutId = setTimeout(() => {
          clearInterval(interval)
          spinIntervalRef.current[reelIndex] = null
          spinTimeoutRef.current[reelIndex] = null

          if (!isMountedRef.current) {
            resolve([])
            return
          }

          const finalReel = predeterminedResult ?? generateRandomReel()
          setGrid((prevGrid) => {
            const newGrid = [...prevGrid]
            newGrid[reelIndex] = finalReel
            return newGrid
          })
          setSpinningReels((prev) => {
            const next = [...prev]
            next[reelIndex] = false
            return next
          })
          resolve(finalReel)
        }, duration)

        spinTimeoutRef.current[reelIndex] = timeoutId
      })
    },
    [isMountedRef, setGrid, setSpinningReels, spinIntervalRef, spinTimeoutRef],
  )
}
