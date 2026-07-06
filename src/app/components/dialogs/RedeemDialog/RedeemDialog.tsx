/**
 * RedeemDialog Component
 *
 * Mock version of the PlayFame "Prize Redemption" dialog.
 * Triggered by the "Redeem" button in the BalanceBlock (sidebar drawer).
 */

import { useState } from 'react'
import { m, LazyMotion, domAnimation, AnimatePresence } from 'motion/react'

import { useBrand } from '@/app/brands'
import { useBankAccountActions, useBankAccountData } from '@/app/stores/core/useBankAccountStore'
import { useWalletActions, useWalletBalance } from '@/app/stores/core/useWalletStore'
import type { BankAccount } from '@/app/types/bankAccount'
import { logger } from '@/shared/logger'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

import { MobileHeader } from './RedeemDialogParts'
import { StandardACHRedeemFlow } from './StandardACHRedeemFlow'
import { ConfirmRedemptionView, GiftCardsFlowView, RedeemMainView, SuccessView } from './RedeemDialogViews'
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
} from './redeemDialogUtils'
import '@/app/styles/redeem-dialog.css'

export interface RedeemDialogProps {
  isOpen: boolean
  onClose: () => void
}

const mobileVariants = {
  hidden: { x: '-100%' },
  visible: { x: 0, transition: { duration: 0.3, ease: [0, 0, 0.58, 1] as const } },
  exit: { x: '-100%', transition: { duration: 0.25, ease: [0.42, 0, 1, 1] as const } },
}

/**
 * Renders the Redeem Dialog mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function RedeemDialog({ isOpen, onClose }: RedeemDialogProps) {
  const brand = useBrand()
  const [flow, setFlow] = useState<RedeemFlow>('main')
  const [redeemAmount, setRedeemAmount] = useState('')
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const { clearTimeouts: clearCloseResetTimer, scheduleTimeout: scheduleCloseReset } = useTimeoutRegistry()
  const { clearTimeouts: clearConfirmTimer, scheduleTimeout: scheduleConfirmTimer } = useTimeoutRegistry()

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

  const handleClose = () => {
    onClose()
    clearCloseResetTimer()
    clearConfirmTimer()
    scheduleCloseReset(() => {
      setFlow('main')
      setRedeemAmount('')
      setSelectedAccountId(null)
      setIsProcessing(false)
    }, 300)
  }

  const applyBackTransition = (transition: RedeemBackTransition) => {
    if (transition.kind === 'flow') {
      setFlow(transition.flow)
      return
    }

    handleClose()
  }

  const handleFlowBack = (backFlow: RedeemFlow) => {
    applyBackTransition(
      resolveRedeemBackTransition({
        flow: backFlow,
        bankAccountCount: bankAccounts.length,
        linkBankBackPolicy: 'main',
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
      missingBankAccountFlow: 'selectBank',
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

  return (
    <LazyMotion features={domAnimation}>
      <AnimatePresence mode='wait'>
        {isOpen && (
          <m.div
            data-testid='redeem-dialog'
            className='redeem-dialog-fullpage'
            variants={mobileVariants}
            initial='hidden'
            animate='visible'
            exit='exit'
            role='dialog'
            aria-modal='true'
            aria-label='Prize Redemption'
          >
            <MobileHeader title={getRedeemFlowTitle(flow)} onBack={handleBack} />

            <div className='redeem-dialog-fullpage__content'>
              {flow === 'main' && (
                <RedeemMainView
                  brandLogo={brand.logo}
                  brandLabel={brand.label}
                  scBalance={sc}
                  unplayedBalance={unplayedBalance}
                  redeemableBalance={redeemableBalance}
                  onGiftCardsClick={handleGiftCardsClick}
                  onCashPrizeClick={handleCashPrizeClick}
                  onViewHistory={handleViewHistory}
                />
              )}

              {flow === 'giftCards' && (
                <GiftCardsFlowView
                  onBack={() => {
                    handleFlowBack('giftCards')
                  }}
                />
              )}

              {(flow === 'selectBank' || flow === 'linkBank') && (
                <StandardACHRedeemFlow
                  onBankSelected={handleBankSelect}
                  onBack={() => {
                    handleFlowBack(flow)
                  }}
                />
              )}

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

              {flow === 'success' && (
                <SuccessView parsedAmount={parsedAmount} selectedAccount={selectedAccount} onClose={handleClose} />
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </LazyMotion>
  )
}

export default RedeemDialog
