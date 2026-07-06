/**
 * Account Lottery Page
 *
 * PRD: prd-backoffice-account.md
 *
 * User Story 1: View User Lottery List (Account Gaming Features)
 * - Shows list of all lotteries user was assigned to
 * - Search by lottery name, filter by status
 * - "View Draws" button to drill into draw details
 *
 * User Story 2: View User Lottery Draws (Account Gaming Features)
 * - Shows all draws for a specific lottery from user's perspective
 * - Breadcrumb navigation back to lotteries list
 * - Filters by status, won, participated
 */

import React, { useCallback, useMemo, useState } from 'react'
import {
  AccountLotteryDrawsView,
  AccountLotteryListView,
} from '@/backoffice/components/pages/account/AccountLotteryPageViews'
import { useBoAccountNavigation } from '@/backoffice/stores/boAccountNavigationStore'
import { lotteries, lotteryDraws, participantLotteryAssignments, participantDrawData } from '@/backoffice/data'
import {
  getEnrichedAssignments,
  getUserLotteryDraws,
} from '@/backoffice/components/pages/account/accountLotteryViewModel'
import type { SelectedLottery } from '@/backoffice/components/pages/account/accountLotteryViewModel'

type ViewMode = 'list' | 'draws'

/**
 * Renders the Account Lottery Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const AccountLotteryPage: React.FC = () => {
  const { accountId } = useBoAccountNavigation()

  // View state
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [selectedLottery, setSelectedLottery] = useState<SelectedLottery | null>(null)

  const assignments = useMemo(() => {
    return getEnrichedAssignments(accountId || '', lotteries, participantLotteryAssignments)
  }, [accountId])

  const draws = useMemo(() => {
    if (!selectedLottery || !accountId) return []
    return getUserLotteryDraws({
      accountId,
      lotteryId: selectedLottery.id,
      lotteries,
      lotteryDraws,
      participantDrawData,
      assignments: participantLotteryAssignments,
    })
  }, [accountId, selectedLottery])

  const handleViewDraws = useCallback((lotteryId: number, lotteryName: string) => {
    setSelectedLottery({ id: lotteryId, name: lotteryName })
    setViewMode('draws')
  }, [])

  const handleBackToList = useCallback(() => {
    setViewMode('list')
    setSelectedLottery(null)
  }, [])

  // Render draws view
  if (viewMode === 'draws' && selectedLottery) {
    return (
      <AccountLotteryDrawsView
        lotteryName={selectedLottery.name}
        lotteryId={selectedLottery.id}
        draws={draws}
        onBack={handleBackToList}
      />
    )
  }

  // Render lotteries list view
  return <AccountLotteryListView assignments={assignments} onViewDraws={handleViewDraws} />
}
