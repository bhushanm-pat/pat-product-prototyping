import { useEffect, useRef, type RefObject } from 'react'
import type { SlotMachineState } from './slotTypes'

/** Timer and lifecycle refs owned by the SlotMachine controller. */
export interface SlotMachineTimerRefs {
  /** Per-reel interval refs used while reels cycle random symbols. */
  spinIntervalRef: RefObject<(ReturnType<typeof setInterval> | null)[]>
  /** Per-reel timeout refs used to settle staggered reel animations. */
  spinTimeoutRef: RefObject<(ReturnType<typeof setTimeout> | null)[]>
  /** Mounted flag checked before reel animation state is settled. */
  isMountedRef: RefObject<boolean>
}

/**
 * Creates SlotMachine timer refs and clears pending reel timers on unmount.
 *
 * @returns Timer refs shared by the reel animation controller.
 */
export function useSlotMachineTimerRefs(): SlotMachineTimerRefs {
  const spinIntervalRef = useRef<(ReturnType<typeof setInterval> | null)[]>([null, null, null, null, null])
  const spinTimeoutRef = useRef<(ReturnType<typeof setTimeout> | null)[]>([null, null, null, null, null])
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    const intervalRefs = spinIntervalRef.current
    const timeoutRefs = spinTimeoutRef.current
    return () => {
      isMountedRef.current = false
      intervalRefs.forEach((interval) => {
        if (interval) clearInterval(interval)
      })
      timeoutRefs.forEach((timeout) => {
        if (timeout) clearTimeout(timeout)
      })
    }
  }, [])

  return { spinIntervalRef, spinTimeoutRef, isMountedRef }
}

/**
 * Keeps a mutable ref synchronized with the latest SlotMachine state.
 *
 * @param gameState - Current SlotMachine state from React state.
 * @returns Ref containing the latest SlotMachine state for async spin callbacks.
 */
export function useSyncedSlotMachineStateRef(gameState: SlotMachineState): RefObject<SlotMachineState> {
  const gameStateRef = useRef(gameState)

  useEffect(() => {
    gameStateRef.current = gameState
  }, [gameState])

  return gameStateRef
}
