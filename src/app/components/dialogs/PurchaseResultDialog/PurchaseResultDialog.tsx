/**
 * PurchaseResultDialog Components
 *
 * Displays the result of a purchase attempt - either success or error.
 *
 * Based on native references:
 * - PurchaseSuccessfulModal: Shows purchased items, unlocked offers, "back to game"
 * - PurchaseErrorModal: Simple TextModalTemplate with title + description only
 */

import { useCallback } from 'react'

import { useBrand } from '@/app/brands'

import { PurchaseErrorDialogView, PurchaseSuccessDialogView } from './PurchaseResultDialog.parts'

const DEFAULT_SUPPORT_URL = 'https://www.playfame.com/support'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export interface PurchasedItem {
  type: 'GC' | 'SC' | 'FS' | 'XP'
  amount: number
}

export interface PurchaseSuccessDialogProps {
  isOpen: boolean
  onClose: () => void
  purchasedItems: PurchasedItem[]
  totalSpent: string
  onContinue: () => void
}

export interface PurchaseErrorDialogProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description: string
}

/* -----------------------------------------------------------------------------
 * Purchase Success Dialog
 * -------------------------------------------------------------------------- */

/**
 * Renders the Purchase Success Dialog mock UI surface.
 *
 * @param props - Dialog open state, purchased items, total paid, and completion callbacks.
 * @returns JSX for the mock mobile casino experience.
 */
export const PurchaseSuccessDialog = ({
  isOpen,
  onClose,
  purchasedItems,
  totalSpent,
  onContinue,
}: PurchaseSuccessDialogProps) => {
  const brand = useBrand()
  const handleContinue = useCallback(() => {
    onContinue()
    onClose()
  }, [onContinue, onClose])

  return (
    <PurchaseSuccessDialogView
      isOpen={isOpen}
      onClose={onClose}
      purchasedItems={purchasedItems}
      totalSpent={totalSpent}
      statementBrandLabel={brand.label}
      onContinue={handleContinue}
    />
  )
}

/* -----------------------------------------------------------------------------
 * Purchase Error Dialog
 *
 * Simple text modal with title and description only - matches production.
 * Based on: OrderConfirmationMessage/components/CommonMessages/Failed.tsx
 *
 * Native shows:
 * - Red error icon
 * - Title (from error)
 * - Description
 * - "Understood" button (outline style)
 * - "If the issue persists please Contact Us" text below
 * -------------------------------------------------------------------------- */

/**
 * Renders the Purchase Error Dialog mock UI surface.
 *
 * @param props - Dialog open state, error copy, and close action.
 * @returns JSX for the mock mobile casino experience.
 */
export const PurchaseErrorDialog = ({
  isOpen,
  onClose,
  title = 'Purchase Failed',
  description,
}: PurchaseErrorDialogProps) => {
  const brand = useBrand()
  const supportUrl = brand.supportUrl ?? DEFAULT_SUPPORT_URL

  return (
    <PurchaseErrorDialogView
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      supportUrl={supportUrl}
    />
  )
}

export default PurchaseSuccessDialog
