import { useTournamentCountdown } from '@/app/hooks/useTournamentCountdown'
import { useActiveTournament } from '@/app/stores/features/useTournamentStore'
import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { createTournamentWidgetViewModel, shouldRenderTournamentWidget } from './TournamentWidget.model'
import { TournamentInGameTooltip, TournamentWidgetButton } from './TournamentWidget.parts'

interface TournamentWidgetProps {
  /** Callback when widget is clicked to open dialog */
  onOpenDialog?: (tournamentCode: string) => void
}

/** Local storage key for tooltip visibility */
const TOOLTIP_SHOWN_KEY = 'tournament_widget_tooltip_shown'

/**
 * In-game widget showing active tournament status.
 *
 * @param props - Component props.
 * @param props.onOpenDialog - Callback when the widget is clicked to open the tournament dialog.
 * @returns Widget component, or null when no running tournament is active.
 */
export function TournamentWidget({ onOpenDialog }: TournamentWidgetProps) {
  const tournament = useActiveTournament()

  // Live-updating countdown - use empty string fallback for hook stability
  const timeRemaining = useTournamentCountdown(tournament?.endDate ?? '')

  // First-time tooltip state - persisted in localStorage
  const [isTooltipVisible, setIsTooltipVisible] = useState(false)

  // Check if tooltip was already shown on mount
  useEffect(() => {
    const wasShown = localStorage.getItem(TOOLTIP_SHOWN_KEY)
    if (!wasShown) {
      setIsTooltipVisible(true)
    }
  }, [])

  // Close tooltip and persist
  const closeTooltip = useCallback(() => {
    localStorage.setItem(TOOLTIP_SHOWN_KEY, 'true')
    setIsTooltipVisible(false)
  }, [])

  if (!shouldRenderTournamentWidget(tournament)) {
    return null
  }

  const viewModel = createTournamentWidgetViewModel(tournament)

  const handleClick = () => {
    if (onOpenDialog) {
      onOpenDialog(viewModel.tournamentCode)
    }
    // Also close tooltip if visible
    if (isTooltipVisible) {
      closeTooltip()
    }
  }

  return (
    <div className='relative'>
      <TournamentWidgetButton
        data-testid='tournament-widget-click'
        viewModel={viewModel}
        timeRemaining={timeRemaining}
        onClick={handleClick}
      />
      <AnimatePresence>{isTooltipVisible && <TournamentInGameTooltip onClose={closeTooltip} />}</AnimatePresence>
    </div>
  )
}
