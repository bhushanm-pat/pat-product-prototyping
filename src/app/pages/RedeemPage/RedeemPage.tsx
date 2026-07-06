/**
 * RedeemPage Component
 *
 * Full-page redeem flow for mobile web.
 * On production mobile web, redeem is a SEPARATE PAGE (/mobile-redeem),
 * not a modal overlay. This matches that behavior.
 *
 * PRODUCTION REFERENCE:
 * - frontend/b2-playfame-ui/app/[locale]/(pages)/mobile-redeem/page.tsx
 * - frontend/payment-ui/libs/apps/redeem/src/feature/withdraw-dialog/
 * - frontend/payment-ui/libs/apps/redeem/src/shared/feature/caption/
 *
 * MOBILE BEHAVIOR:
 * This is a FULL PAGE that:
 * 1. Takes over the entire phone container
 * 2. Has a fixed header with back button at the top
 * 3. Back button navigates to previous page (lobby)
 * 4. No sidebar drawer visible - it's a completely separate page
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBrand } from '@/app/brands'
import { useBankAccountActions, useBankAccountData } from '@/app/stores/core/useBankAccountStore'
import { useWalletBalance, useWalletActions } from '@/app/stores/core/useWalletStore'
import { StandardACHRedeemFlow } from '@/app/components/dialogs/RedeemDialog/StandardACHRedeemFlow'
import {
  formatDefaultRedeemAmount,
  getRedeemBalanceBreakdown,
  getRedeemFlowTitle,
  parseRedeemAmount,
  resolveCashPrizeRedeemFlow,
  resolveGiftCardsRedeemFlow,
  resolveRedeemBackTransition,
  resolveSelectedRedemptionAccount,
  type RedeemBackTransition,
  type RedeemFlow,
} from '@/app/components/dialogs/RedeemDialog/redeemDialogUtils'
import { logger } from '@/shared/logger'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import type { BankAccount } from '@/app/types/bankAccount'
import {
  ConfirmRedemptionView,
  GiftCardsFlowView,
  MobileHeader,
  RedeemMainView,
  RedeemPageLogo,
  SuccessView,
} from '@/app/pages/RedeemPage/RedeemPage.views'
import '@/app/styles/redeem-page.css'

/* -----------------------------------------------------------------------------
 * Bank selection/linking is handled by StandardACHRedeemFlow.
 * -------------------------------------------------------------------------- */

/* -----------------------------------------------------------------------------
 * Main RedeemPage Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Redeem Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function RedeemPage() {
  const navigate = useNavigate()
  const brand = useBrand()
  const [flow, setFlow] = useState<RedeemFlow>('main')
  const [redeemAmount, setRedeemAmount] = useState('')
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const { clearTimeouts: clearConfirmTimer, scheduleTimeout: scheduleConfirmTimer } = useTimeoutRegistry()

  // Reset flow state when navigating to this page
  // This ensures users always start from 'main' when entering the page
  // Also cleanup any pending timeouts on unmount
  useEffect(() => {
    setFlow('main')
    setRedeemAmount('')
    setSelectedAccountId(null)
    setIsProcessing(false)

    return () => {
      clearConfirmTimer()
    }
  }, [clearConfirmTimer])

  const { sc } = useWalletBalance()
  const { setSC } = useWalletActions()
  const { bankAccounts, redemptionAccountId } = useBankAccountData()
  const { setRedemptionAccount } = useBankAccountActions()

  const { unplayedBalance, redeemableBalance } = getRedeemBalanceBreakdown(sc)
  const parsedAmount = parseRedeemAmount(redeemAmount)
  const selectedAccount = resolveSelectedRedemptionAccount({
    selectedAccountId,
    redemptionAccountId,
    bankAccounts,
  })

  // Handle back navigation based on current flow
  const applyBackTransition = (transition: RedeemBackTransition) => {
    if (transition.kind === 'flow') {
      setFlow(transition.flow)
      return
    }

    void navigate(-1)
  }

  const handleFlowBack = (backFlow: RedeemFlow) => {
    applyBackTransition(
      resolveRedeemBackTransition({
        flow: backFlow,
        bankAccountCount: bankAccounts.length,
        linkBankBackPolicy: 'selectBankWhenAccountsExist',
      }),
    )
  }

  const handleBack = () => {
    handleFlowBack(flow)
  }

  const handleGiftCardsClick = () => {
    const nextFlow = resolveGiftCardsRedeemFlow(redeemableBalance)

    if (!nextFlow) {
      return
    }

    logger.warn('[Mock] Opening Prizeout widget for gift cards')
    setFlow(nextFlow)
  }

  const handleCashPrizeClick = () => {
    const nextFlow = resolveCashPrizeRedeemFlow({
      redeemableBalance,
      bankAccountCount: bankAccounts.length,
      missingBankAccountFlow: 'linkBank',
    })

    if (nextFlow) {
      setFlow(nextFlow)
    }
  }

  const handleBankSelect = (account: BankAccount) => {
    setSelectedAccountId(account.accountId)
    setRedeemAmount(formatDefaultRedeemAmount(redeemableBalance))
    setFlow('confirm')
  }

  const handleConfirm = () => {
    setIsProcessing(true)
    logger.warn(`[Mock] Processing redemption of ${String(parsedAmount)} SC to ${String(selectedAccount?.bankName)}`)

    if (selectedAccountId) {
      setRedemptionAccount(selectedAccountId)
    }

    clearConfirmTimer()
    scheduleConfirmTimer(() => {
      setSC(sc - parsedAmount)
      setIsProcessing(false)
      setFlow('success')
    }, 2000)
  }

  const handleViewHistory = () => {
    logger.warn('[Mock] Opening redemption history')
  }

  const handleDone = () => {
    void navigate(-1) // Go back to previous page
  }

  return (
    <div className='redeem-page'>
      {/* Production: Logo has order: -1 on mobile to appear above header */}
      <RedeemPageLogo brandLogo={brand.logo} brandLabel={brand.label} />

      {/* Mobile Header with Back Button - appears after logo due to flex order */}
      <MobileHeader title={getRedeemFlowTitle(flow)} onBack={handleBack} />

      {/* Scrollable Content Area */}
      <div className='redeem-page__content'>
        {/* Main Prize Redemption View */}
        {flow === 'main' && (
          <RedeemMainView
            scBalance={sc}
            unplayedBalance={unplayedBalance}
            redeemableBalance={redeemableBalance}
            onGiftCardsClick={handleGiftCardsClick}
            onCashPrizeClick={handleCashPrizeClick}
            onViewHistory={handleViewHistory}
          />
        )}

        {/* Gift Cards Flow (Prizeout placeholder) */}
        {flow === 'giftCards' && (
          <GiftCardsFlowView
            onBack={() => {
              handleFlowBack('giftCards')
            }}
          />
        )}

        {/* Bank Selection/Linking Flow (Standard ACH) */}
        {(flow === 'selectBank' || flow === 'linkBank') && (
          <StandardACHRedeemFlow
            onBankSelected={handleBankSelect}
            onBack={() => {
              handleFlowBack(flow)
            }}
          />
        )}

        {/* Confirm Redemption */}
        {flow === 'confirm' && selectedAccount && (
          <ConfirmRedemptionView
            parsedAmount={parsedAmount}
            selectedAccount={selectedAccount}
            isProcessing={isProcessing}
            onBack={() => {
              handleFlowBack('confirm')
            }}
            onConfirm={handleConfirm}
          />
        )}

        {/* Success */}
        {flow === 'success' && (
          <SuccessView parsedAmount={parsedAmount} selectedAccount={selectedAccount} onDone={handleDone} />
        )}
      </div>
    </div>
  )
}

export default RedeemPage
