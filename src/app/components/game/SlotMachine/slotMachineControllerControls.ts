import { useCallback, useEffect, type Dispatch, type SetStateAction } from 'react'
import { audioManager, initializeSlotAudio } from './AudioManager'
import { BET_OPTIONS } from './slotConfig'
import { clampSlotLineCount } from './slotMachineModel'
import type { SlotMachineState } from './slotTypes'

type StateSetter<T> = Dispatch<SetStateAction<T>>

/** Public UI controls exposed by the SlotMachine controller. */
export interface SlotMachineControls {
  /** Toggle active payline preview visibility. */
  togglePaylines: () => void
  /** Set the active payline count after clamping to valid lines. */
  setLines: (lines: number) => void
  /** Set the wager per active line when the value is valid. */
  setBetPerLine: (bet: number) => void
  /** Mute or unmute slot sounds. */
  toggleSound: () => void
}

/**
 * Initializes the SlotMachine audio manager once for mounted controllers.
 *
 * @returns Nothing; audio setup is performed as an effect.
 */
export function useSlotAudioInitialization(): void {
  useEffect(() => {
    initializeSlotAudio()
  }, [])
}

/**
 * Creates stable SlotMachine UI control callbacks.
 *
 * @param setGameState - React state setter for the SlotMachine state.
 * @param setShowPaylines - React state setter for payline preview visibility.
 * @returns Control callbacks consumed by SlotControls.
 */
export function useSlotMachineControls(
  setGameState: StateSetter<SlotMachineState>,
  setShowPaylines: StateSetter<boolean>,
): SlotMachineControls {
  const setLines = useCallback(
    (lines: number) => {
      setGameState((prev) => ({ ...prev, currentBet: clampSlotLineCount(lines) }))
      setShowPaylines(true)
    },
    [setGameState, setShowPaylines],
  )

  const setBetPerLine = useCallback(
    (bet: number) => {
      if (BET_OPTIONS.includes(bet)) {
        setGameState((prev) => ({ ...prev, betPerLine: bet }))
      }
    },
    [setGameState],
  )

  const toggleSound = useCallback(() => {
    setGameState((prev) => {
      const soundEnabled = !prev.soundEnabled
      if (soundEnabled) audioManager.unmute()
      else audioManager.mute()
      return { ...prev, soundEnabled }
    })
  }, [setGameState])

  const togglePaylines = useCallback(() => {
    setShowPaylines((showPaylines) => !showPaylines)
  }, [setShowPaylines])

  return { setLines, setBetPerLine, toggleSound, togglePaylines }
}
