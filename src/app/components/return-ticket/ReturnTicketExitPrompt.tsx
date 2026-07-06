import { useEffect, useState } from 'react'

import { useBrandId } from '@/app/brands'
import { Modal } from '@/app/components/ui/Modal'
import { usePlayPaceForBrand } from '@/app/stores/features/prototypes/usePlayPaceStore'
import { ReturnTicketCard } from './ReturnTicketCard'
import { useReturnTicketViewState } from './useReturnTicketViewState'

function promptSeenKey(brandId: string): string {
  return `return-ticket-exit-prompt-seen:${brandId}`
}

/**
 * Session-exit Return Ticket prompt: opens once per tab session when the
 * player lands back in the lobby after actually playing a game this visit
 * (Play Pace's session record), and only while no ticket is planned yet.
 * Planning the next visit is an end-of-play decision, so the prompt fires
 * at the natural session break (game → lobby) instead of occupying lobby
 * real estate.
 *
 * @returns Modal-wrapped Return Ticket planner, or null outside the window.
 */
export function ReturnTicketExitPrompt() {
  const brandId = useBrandId()
  const { viewState } = useReturnTicketViewState(brandId)
  const playPaceSession = usePlayPaceForBrand(brandId)
  const [open, setOpen] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  const plannerEligible = viewState.shouldRender && viewState.stateLabel === 'planner'
  const playedThisVisit = (playPaceSession?.gameCodes.length ?? 0) > 0

  useEffect(() => {
    if (!plannerEligible || !playedThisVisit || dismissed || open) return
    if (window.sessionStorage.getItem(promptSeenKey(brandId)) !== null) return
    window.sessionStorage.setItem(promptSeenKey(brandId), String(Date.now()))
    setOpen(true)
  }, [plannerEligible, playedThisVisit, dismissed, open, brandId])

  if (!open) return null

  const close = () => {
    setOpen(false)
    setDismissed(true)
  }

  return (
    <Modal isOpen onClose={close} size='sm' showCloseButton closeOnBackdropClick>
      <Modal.Content className='p-2' data-testid='return-ticket-exit-prompt'>
        <ReturnTicketCard />
      </Modal.Content>
    </Modal>
  )
}
