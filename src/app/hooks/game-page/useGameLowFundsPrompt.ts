import { useEffect, useRef } from 'react'
import { LOW_FUNDS_THRESHOLD_SC, isLowOnFunds } from '@/app/data/getLowFundsOffers'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

const ENTRY_LOW_FUNDS_DELAY_MS = 500
const GAMEPLAY_LOW_FUNDS_DELAY_MS = 1000

interface LowFundsPromptState {
  balance: number
  hasShownLowFunds: boolean
  isDialogOpen: boolean
}

interface GameplayLowFundsPromptState extends LowFundsPromptState {
  previousBalance: number
}

interface GameLowFundsPromptOptions {
  gameId: string | undefined
  isDialogOpen: boolean
  onOpenLowFunds: () => void
  sc: number
}

/**
 * Checks whether page entry should open the low-funds dialog.
 *
 * @param state - Balance, dialog, and session prompt state.
 * @returns Whether to schedule the entry prompt.
 */
export function shouldShowEntryLowFundsPrompt(state: LowFundsPromptState): boolean {
  return isLowOnFunds(state.balance) && !state.hasShownLowFunds && !state.isDialogOpen
}

/**
 * Checks whether gameplay crossed below the low-funds threshold.
 *
 * @param state - Previous/current balance plus dialog and session prompt state.
 * @returns Whether to schedule the gameplay prompt.
 */
export function shouldShowGameplayLowFundsPrompt(state: GameplayLowFundsPromptState): boolean {
  return (
    state.previousBalance >= LOW_FUNDS_THRESHOLD_SC &&
    state.balance < LOW_FUNDS_THRESHOLD_SC &&
    !state.hasShownLowFunds &&
    !state.isDialogOpen
  )
}

/**
 * Owns low-funds prompt timing for the game page.
 *
 * @param options - Current game, SC balance, dialog state, and open callback.
 */
export function useGameLowFundsPrompt(options: GameLowFundsPromptOptions): void {
  const { gameId, isDialogOpen, onOpenLowFunds, sc } = options
  const { clearTimeouts: clearEntryLowFundsTimer, scheduleTimeout: scheduleEntryLowFundsTimer } = useTimeoutRegistry()
  const { clearTimeouts: clearGameplayLowFundsTimer, scheduleTimeout: scheduleGameplayLowFundsTimer } =
    useTimeoutRegistry()
  const hasShownLowFundsRef = useRef(false)
  const previousBalanceRef = useRef(sc)
  const latestScRef = useRef(sc)
  const isDialogOpenRef = useRef(isDialogOpen)

  useEffect(() => {
    latestScRef.current = sc
  }, [sc])

  useEffect(() => {
    isDialogOpenRef.current = isDialogOpen
  }, [isDialogOpen])

  useEffect(() => {
    hasShownLowFundsRef.current = false
    previousBalanceRef.current = latestScRef.current
  }, [gameId])

  useEffect(() => {
    clearEntryLowFundsTimer()

    if (
      shouldShowEntryLowFundsPrompt({
        balance: latestScRef.current,
        hasShownLowFunds: hasShownLowFundsRef.current,
        isDialogOpen: isDialogOpenRef.current,
      })
    ) {
      scheduleEntryLowFundsTimer(() => {
        onOpenLowFunds()
        hasShownLowFundsRef.current = true
      }, ENTRY_LOW_FUNDS_DELAY_MS)

      return () => {
        clearEntryLowFundsTimer()
      }
    }
  }, [clearEntryLowFundsTimer, gameId, onOpenLowFunds, scheduleEntryLowFundsTimer])

  useEffect(() => {
    const previousBalance = previousBalanceRef.current

    if (
      shouldShowGameplayLowFundsPrompt({
        balance: sc,
        hasShownLowFunds: hasShownLowFundsRef.current,
        isDialogOpen,
        previousBalance,
      })
    ) {
      clearGameplayLowFundsTimer()
      scheduleGameplayLowFundsTimer(() => {
        onOpenLowFunds()
        hasShownLowFundsRef.current = true
      }, GAMEPLAY_LOW_FUNDS_DELAY_MS)

      previousBalanceRef.current = sc
      return () => {
        clearGameplayLowFundsTimer()
      }
    }

    previousBalanceRef.current = sc
  }, [clearGameplayLowFundsTimer, isDialogOpen, onOpenLowFunds, sc, scheduleGameplayLowFundsTimer])
}
