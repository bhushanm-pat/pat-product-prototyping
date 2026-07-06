/**
 * LegacyStoreDialogs Component
 *
 * Hosts dialogs still wired through useUIStore while GlobalDialogs focuses on
 * registry-backed and feature-owned dialog systems.
 *
 * @module LegacyStoreDialogs
 */

import { lazy, Suspense, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

import type { AnimationType } from '@/app/animations/revealAnimations'
import { useBrand, useBrandSlot } from '@/app/brands'
import { LowOnFundsDialog } from '@/app/components/dialogs/LowOnFundsDialog'
import { getLegacyPurchaseSuccessDisplay } from '@/app/components/dialogs/legacyStoreDialogsModel'
import { getLoyaltyDialogPropsFromStore } from '@/app/data/getDemoLoyalty'
import { getLobbyGames } from '@/app/data/getLobbyGames'
import { calculateProgressPercentage, getLevelByXP, getNextLevel } from '@/app/data/loyaltyLevels'
import { useFlashOfferData } from '@/app/stores/offers/useFlashOfferStore'
import { useFreeSpinsActions, useFreeSpinsData } from '@/app/stores/offers/useFreeSpinsStore'
import { useLoyaltyData } from '@/app/stores/features/useLoyaltyStore'
import { useDialogActions, useLegacyStoreDialogStates } from '@/app/stores/core/useUIStore'

const FreeSpinsDialog = lazy(() =>
  import('@/app/components/dialogs/FreeSpinsDialog').then((m) => ({ default: m.FreeSpinsDialog })),
)
const PurchaseSuccessDialog = lazy(() =>
  import('@/app/components/dialogs/PurchaseResultDialog').then((m) => ({ default: m.PurchaseSuccessDialog })),
)
const PurchaseErrorDialog = lazy(() =>
  import('@/app/components/dialogs/PurchaseResultDialog').then((m) => ({ default: m.PurchaseErrorDialog })),
)
const SearchModal = lazy(() => import('@/app/components/dialogs/SearchModal').then((m) => ({ default: m.SearchModal })))
const WelcomeModal = lazy(() =>
  import('@/app/components/dialogs/WelcomeModal').then((m) => ({ default: m.WelcomeModal })),
)

interface LegacyStoreDialogsProps {
  /** Selected reveal animation for legacy dialogs that support animation variants. */
  animationType: AnimationType
  /** Replay counter used as part of keyed legacy dialog remounts. */
  replayTrigger: number
}

/**
 * Renders dialogs still backed by the legacy UI store.
 *
 * @param props - Selected animation metadata from the global UI store
 * @returns Legacy dialog host for loyalty, wallet, bonus, purchase, search, and welcome flows
 *
 * @example
 * ```tsx
 * <LegacyStoreDialogs animationType={selectedAnimation} replayTrigger={replayTrigger} />
 * ```
 */
export function LegacyStoreDialogs({ animationType, replayTrigger }: LegacyStoreDialogsProps) {
  const legacyDialogs = useLegacyStoreDialogStates()
  const { closeDialog: closeLegacyDialog } = useDialogActions()
  const brand = useBrand()
  const LoyaltyDialogSlot = useBrandSlot('loyalty-dialog')
  const DailyBonusDialogSlot = useBrandSlot('daily-bonus-dialog')
  const navigate = useNavigate()

  const { xp } = useLoyaltyData()
  const currentLevel = useMemo(() => getLevelByXP(xp), [xp])
  const nextLevel = useMemo(() => getNextLevel(currentLevel) ?? currentLevel, [currentLevel])
  const progressPercentage = useMemo(() => calculateProgressPercentage(xp, currentLevel), [xp, currentLevel])
  const loyaltyDialogProps = useMemo(
    () =>
      legacyDialogs.loyalty
        ? getLoyaltyDialogPropsFromStore(xp, currentLevel, nextLevel, progressPercentage, brand.id)
        : null,
    [brand.id, currentLevel, legacyDialogs.loyalty, nextLevel, progressPercentage, xp],
  )

  const { currentOffer: freeSpinsOffer } = useFreeSpinsData()
  const { activateOffer: activateFreeSpins } = useFreeSpinsActions()
  const allGames = useMemo(() => getLobbyGames(brand.id), [brand.id])

  const { lastPurchase: flashOfferLastPurchase } = useFlashOfferData()
  const purchaseSuccessDisplay = useMemo(
    () => getLegacyPurchaseSuccessDisplay(flashOfferLastPurchase),
    [flashOfferLastPurchase],
  )

  return (
    <Suspense fallback={null}>
      {/* Loyalty Dialog — brand baseline plus optional experiment override */}
      {loyaltyDialogProps && LoyaltyDialogSlot && (
        <LoyaltyDialogSlot
          key={`loyalty-${String(replayTrigger)}`}
          {...loyaltyDialogProps}
          isOpen={legacyDialogs.loyalty}
          onClose={() => {
            closeLegacyDialog('loyalty')
          }}
          animationType={animationType}
        />
      )}

      {/* Low On Funds Dialog (legacy) */}
      <LowOnFundsDialog
        isOpen={legacyDialogs.lowOnFunds}
        onClose={() => {
          closeLegacyDialog('lowOnFunds')
        }}
        currency='SC'
      />

      {/* Daily reward dialog — brand baseline (MegaBonanza renders its own daily-login view) */}
      {DailyBonusDialogSlot && (
        <DailyBonusDialogSlot
          isOpen={legacyDialogs.dailyBonus}
          onClose={() => {
            closeLegacyDialog('dailyBonus')
          }}
        />
      )}

      {/* Free Spins Dialog */}
      {freeSpinsOffer && (
        <FreeSpinsDialog
          isOpen={legacyDialogs.freeSpins}
          onClose={() => {
            closeLegacyDialog('freeSpins')
          }}
          spinsCount={freeSpinsOffer.spinsCount}
          currency={freeSpinsOffer.currency}
          games={freeSpinsOffer.games}
          expiresAt={freeSpinsOffer.expiresAt}
          onPlayGame={(gameCode) => {
            activateFreeSpins(gameCode)
            void navigate('/game')
          }}
        />
      )}

      {/* Purchase Success Dialog */}
      <PurchaseSuccessDialog
        isOpen={legacyDialogs.purchaseSuccess}
        onClose={() => {
          closeLegacyDialog('purchaseSuccess')
        }}
        purchasedItems={purchaseSuccessDisplay.purchasedItems}
        totalSpent={purchaseSuccessDisplay.totalSpent}
        onContinue={() => {
          closeLegacyDialog('purchaseSuccess')
        }}
      />

      {/* Purchase Error Dialog */}
      <PurchaseErrorDialog
        isOpen={legacyDialogs.purchaseError}
        onClose={() => {
          closeLegacyDialog('purchaseError')
        }}
        title='Purchase Failed'
        description='Your payment could not be processed. Please check your card details and try again.'
      />

      {/* Search Modal */}
      <SearchModal
        isOpen={legacyDialogs.search}
        onClose={() => {
          closeLegacyDialog('search')
        }}
        games={allGames}
        onGameSelect={() => {
          void navigate('/game')
        }}
      />

      {/* Welcome Modal */}
      <WelcomeModal
        isOpen={legacyDialogs.welcome}
        onClose={() => {
          closeLegacyDialog('welcome')
        }}
        userName='Player'
        welcomeBonus={[
          { type: 'GC', amount: 250000 },
          { type: 'SC', amount: 5 },
        ]}
        onGetStarted={() => {
          closeLegacyDialog('welcome')
        }}
      />
    </Suspense>
  )
}
