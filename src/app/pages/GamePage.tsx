/**
 * GamePage
 *
 * Mock game page for testing in-game gamification features.
 * Matches native GameScreenWrapper layout exactly.
 *
 * Layout structure (from native GameScreenWrapper):
 * - GameScreenHeader (hamburger menu, logo, in-play icons, Get Coins button)
 * - Game content area (SlotMachine component)
 * - JackpotBottomBar (when jackpot is enabled)
 *
 * Low on Funds Modal Triggers:
 * - On page entry: Shows if SC balance < 100
 * - During gameplay: Shows if SC balance falls below 100 after a spin
 *
 * @see native/playfame-app/src/screens/GameScreen/components/GameScreenWrapper
 */

import { JackpotBottomBar } from '@/app/components/game/JackpotBottomBar'
import type { SlotBetSnapshot, SlotMachineHandle, SpinResult } from '@/app/components/game/SlotMachine'
import { SlotMachine } from '@/app/components/game/SlotMachine'
import { TrailMeterStrip } from '@/app/components/frontier-trail'
import { SessionMomentumDock } from '@/app/components/session-momentum'
import { TournamentWidget } from '@/app/components/game/TournamentWidget'
import { TournamentDialog } from '@/app/components/dialogs/TournamentDialog'
import { getLobbyGameByCode } from '@/app/data/getLobbyGames'
import { useWalletSC } from '@/app/stores/core/useWalletStore'
import { useDialogActions, useDialogState } from '@/app/stores/core/useUIStore'
import { getSpinsLeft, useLastGameReentryActions } from '@/app/stores/features/useLastGameReentryStore'
import { useStyleSeriesActions } from '@/app/stores/features/prototypes/useStyleSeriesStore'
import { useTrailMeterActions } from '@/app/stores/features/prototypes/useTrailMeterStore'
import { useFreeSpinsStore } from '@/app/stores/offers/useFreeSpinsStore'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useIsFeatureAvailable } from '@/app/brands'
import { useBrandId, useBrandSlot } from '@/app/brands'
import { useGameLowFundsPrompt } from '@/app/hooks/game-page/useGameLowFundsPrompt'
import { useGamePagePresence } from '@/app/hooks/game-page/useGamePagePresence'
import { logger } from '@/shared/logger'
import { sx } from '@/shared/utils/sx'

/**
 * Renders the Game Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function GamePage() {
  const { id } = useParams<{ id: string }>()
  // Legacy dialogs (loyalty, lowOnFunds) are opened via the store
  const { openDialog } = useDialogActions()
  const isLowOnFundsDialogOpen = useDialogState('lowOnFunds')

  const GameHeader = useBrandSlot('game-header')
  const brandId = useBrandId()
  const hasTournaments = useIsFeatureAvailable('tournament-swimlane')
  const { recordLastGame } = useLastGameReentryActions()
  const { recordSpin: recordSeriesSpin } = useStyleSeriesActions()
  const { recordSpin: recordTrailSpin } = useTrailMeterActions()

  useGamePagePresence(id, brandId)

  // Wallet SC balance for slot machine
  const { sc, addSC, subtractSC } = useWalletSC()

  // Currency toggle for jackpot bar demo - SC (sweepstakes) is the default
  const [currency] = useState<'GC' | 'SC'>('SC')

  // Tournament dialog state
  const [tournamentDialogCode, setTournamentDialogCode] = useState<string | null>(null)
  const [spinCount, setSpinCount] = useState(0)
  const [lastWinAmount, setLastWinAmount] = useState<number | null>(null)
  const [momentumGameId, setMomentumGameId] = useState<string | null>(null)
  const [betSnapshot, setBetSnapshot] = useState<SlotBetSnapshot | null>(null)
  const game = useMemo(() => (id ? getLobbyGameByCode(brandId, id) : null), [brandId, id])

  // Slot machine ref for imperative control
  const slotMachineRef = useRef<SlotMachineHandle>(null)
  const openLowFundsDialog = useCallback(() => {
    openDialog('lowOnFunds')
  }, [openDialog])

  useGameLowFundsPrompt({
    gameId: id,
    isDialogOpen: isLowOnFundsDialogOpen,
    onOpenLowFunds: openLowFundsDialog,
    sc,
  })

  // Reset session momentum state when navigating between games.
  useEffect(() => {
    setSpinCount(0)
    setLastWinAmount(null)
    setMomentumGameId(null)
  }, [id])

  useEffect(() => {
    if (!game || !betSnapshot) return

    recordLastGame(brandId, {
      game,
      lineCount: betSnapshot.activeLines,
      betPerLine: betSnapshot.betPerLine,
      totalBet: betSnapshot.totalBet,
      spinsLeft: getSpinsLeft(betSnapshot.balance, betSnapshot.totalBet),
      spinCount,
      lastWinAmount,
    })
  }, [brandId, game, lastWinAmount, recordLastGame, betSnapshot, spinCount])

  // Handle balance changes from slot machine (bet deductions and wins)
  const handleBalanceChange = useCallback(
    (delta: number) => {
      if (delta < 0) {
        // Bet deduction — an activated free spin for this game covers the
        // wager instead of the SC balance (makes the Free Spins offer's
        // promise real; consumeSpin no-ops and returns false when none
        // remain for this game code).
        if (id !== undefined && useFreeSpinsStore.getState().consumeSpin(id)) {
          return
        }
        subtractSC(Math.abs(delta))
      } else {
        // Win addition
        addSC(delta)
      }
    },
    [subtractSC, addSC, id],
  )

  // Handle spin completion - can trigger gamification events here
  const handleSpinComplete = useCallback(
    (result: SpinResult) => {
      // Future: Trigger quest progress, loyalty XP, chain offer updates
      setMomentumGameId(id ?? null)
      setSpinCount((current) => current + 1)
      setLastWinAmount(result.winAmount)

      // Style Series: settled spins on stage-eligible games score stage points
      recordSeriesSpin(brandId, result.totalBet, result.winAmount)

      // Frontier Trail: settled spins fill the Trail Meter toward an earned pack
      recordTrailSpin(brandId)

      if (result.winAmount > 0) {
        // Could trigger celebration animations or gamification events
        logger.warn('Win detected:', result.winAmount)
      }
    },
    [id, brandId, recordSeriesSpin, recordTrailSpin],
  )

  const handleLoyaltyClick = () => {
    openDialog('loyalty')
  }

  return (
    <div
      className='flex flex-col w-full mx-auto relative'
      style={sx({
        backgroundColor: 'var(--color-header-background)',
        // Fill the mock phone exactly: h-screen (100vh) measures the browser
        // viewport, overflowing the phone frame and pushing the in-flow
        // jackpot bottom bar below the visible area.
        height: 'var(--app-viewport-height, 100vh)',
      })}
    >
      {/* Game Screen Header - native: GameScreenHeader */}
      {/* Now uses dynamic icons from registry via useIconSlots */}
      {GameHeader && <GameHeader gameCode={id} onLoyaltyClick={handleLoyaltyClick} />}

      {/* Tournament Widget - Web frontend: position fixed, top: 64px (below header), right: 20px */}
      {/* In our mock, we use absolute relative to the page container since we're in an iframe-like context */}
      {/* z-50 to ensure it's above slot machine win lines (z-10) */}
      {hasTournaments && (
        <div
          className='absolute z-50'
          style={sx({
            // Position just below the header (header height is ~64px)
            top: '100px',
            right: '12px',
          })}
        >
          <TournamentWidget onOpenDialog={setTournamentDialogCode} />
        </div>
      )}

      {/* Game Content Area - native: View with flex: 1 */}
      <div className='flex-1 flex flex-col relative'>
        {/* Game Area - SlotMachine component */}
        <div className='flex-1 flex flex-col relative overflow-y-auto'>
          {/* Slot Machine - MIGRATED from Fruit Frenzy */}
          <div className='flex-1 px-2 pt-3 pb-2 flex flex-col'>
            <SlotMachine
              ref={slotMachineRef}
              className='flex-1 min-h-0'
              externalBalance={sc}
              onBalanceChange={handleBalanceChange}
              onSpinComplete={handleSpinComplete}
              onBetSnapshotChange={setBetSnapshot}
            />
          </div>

          {/* Jackpot Bottom Bar - native: JackpotBottomBar */}
          <JackpotBottomBar currency={currency} visible={true} />
        </div>

        {/* Frontier Trail meter — fixed overlay pinned inside the visible phone
            area (the page's h-screen overflows the mock frame and clips
            anything mounted in flow at the bottom; MB only, self-gating) */}
        <TrailMeterStrip />

        <div className='session-momentum-layer'>
          <SessionMomentumDock
            gameCode={momentumGameId === id ? id : undefined}
            lastWinAmount={lastWinAmount}
            spinCount={momentumGameId === id ? spinCount : 0}
          />
        </div>
      </div>

      {/* Tournament Dialog */}
      {hasTournaments && tournamentDialogCode && (
        <TournamentDialog
          tournamentCode={tournamentDialogCode}
          isOpen={true}
          onClose={() => {
            setTournamentDialogCode(null)
          }}
        />
      )}

      {/* Dialogs are rendered by GlobalDialogs in RootLayout (router.tsx) */}
    </div>
  )
}
