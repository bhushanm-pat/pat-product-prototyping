import { useCallback, useState } from 'react'

import type { ParticipantLotteryAssignment } from '@/backoffice/data'
import { ParticipantDrawsView } from '@/backoffice/components/pages/lotteries/ParticipantDrawsView'
import { ParticipantLotteriesSection } from '@/backoffice/components/pages/lotteries/players/ParticipantLotteriesSection'
import {
  ParticipantsSearchSection,
  type SearchFilters,
} from '@/backoffice/components/pages/lotteries/players/ParticipantsSearchSection'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'

type ViewMode = 'search' | 'lotteries' | 'draws'

/**
 * PlayersView (Participants) - CS agent tool for looking up player lottery activity.
 *
 * Navigation flow:
 * Search Results -> Participant Lotteries -> Participant Draws
 */
export function PlayersView() {
  const setActiveView = useBoNavigationStore((state) => state.setActiveView)

  const [viewMode, setViewMode] = useState<ViewMode>('search')
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null)
  const [selectedLottery, setSelectedLottery] = useState<ParticipantLotteryAssignment | null>(null)

  const [filters, setFilters] = useState<SearchFilters>({
    accountId: '',
    lotteryId: '',
    lotteryCode: '',
    dateRange: { start: '', end: '' },
  })
  const [hasSearched, setHasSearched] = useState(false)

  const handleViewParticipant = useCallback((accountId: string) => {
    setSelectedAccountId(accountId)
    setViewMode('lotteries')
  }, [])

  const handleViewDraws = useCallback((assignment: ParticipantLotteryAssignment) => {
    setSelectedLottery(assignment)
    setViewMode('draws')
  }, [])

  const handleBackToSearch = useCallback(() => {
    setViewMode('search')
    setSelectedAccountId(null)
    setSelectedLottery(null)
  }, [])

  const handleBackToLotteries = useCallback(() => {
    setViewMode('lotteries')
    setSelectedLottery(null)
  }, [])

  const handleViewLottery = useCallback(
    (lotteryId: number) => {
      // In a real app, this would navigate to the specific lottery.
      void lotteryId
      setActiveView('LotteriesView')
    },
    [setActiveView],
  )

  const handleViewDraw = useCallback(
    (drawId: number) => {
      // In a real app, this would navigate to the specific draw.
      void drawId
      setActiveView('LotteryDrawsView')
    },
    [setActiveView],
  )

  if (viewMode === 'draws' && selectedAccountId && selectedLottery) {
    return (
      <ParticipantDrawsView
        accountId={selectedAccountId}
        lottery={selectedLottery}
        onBack={handleBackToLotteries}
        onViewDraw={handleViewDraw}
      />
    )
  }

  if (viewMode === 'lotteries' && selectedAccountId) {
    return (
      <ParticipantLotteriesSection
        accountId={selectedAccountId}
        onBack={handleBackToSearch}
        onViewDraws={handleViewDraws}
        onViewLottery={handleViewLottery}
      />
    )
  }

  return (
    <ParticipantsSearchSection
      filters={filters}
      setFilters={setFilters}
      hasSearched={hasSearched}
      setHasSearched={setHasSearched}
      onViewParticipant={handleViewParticipant}
    />
  )
}
