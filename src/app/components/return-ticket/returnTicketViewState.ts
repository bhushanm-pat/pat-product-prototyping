import type { BrandId } from '@/app/brands'
import {
  getReturnTicketOptionByType,
  isReturnTicketSupportedBrand,
  type ReturnTicketOption,
} from '@/app/data/prototypes/returnTicket'
import { isReturnTicketReady, type ReturnTicket } from '@/app/stores/features/prototypes/useReturnTicketStore'

export type ReturnTicketStateLabel = 'planner' | 'planned' | 'ready' | 'repair'

export interface ReturnTicketViewState {
  shouldRender: boolean
  currentOption: ReturnTicketOption | null
  ready: boolean
  repairing: boolean
  stateLabel: ReturnTicketStateLabel
  title: string
  text: string
}

interface ReturnTicketViewStateInput {
  brandId: BrandId
  ticket: ReturnTicket | null
  options: ReturnTicketOption[]
  nowMs: number
}

const EMPTY_VIEW_STATE: ReturnTicketViewState = {
  shouldRender: false,
  currentOption: null,
  ready: false,
  repairing: false,
  stateLabel: 'planner',
  title: '',
  text: '',
}

function getStateLabel(ticket: ReturnTicket | null, ready: boolean, repairing: boolean): ReturnTicketStateLabel {
  if (repairing) return 'repair'
  if (ready) return 'ready'
  if (ticket) return 'planned'
  return 'planner'
}

function getVisibleViewState(
  currentOption: ReturnTicketOption | null,
  ready: boolean,
  repairing: boolean,
  stateLabel: ReturnTicketStateLabel,
  title: string,
  text: string,
): ReturnTicketViewState {
  return {
    shouldRender: true,
    currentOption,
    ready,
    repairing,
    stateLabel,
    title,
    text,
  }
}

/**
 * Derives static card copy and state flags from current Return Ticket data.
 */
export function deriveReturnTicketViewState({
  brandId,
  ticket,
  options,
  nowMs,
}: ReturnTicketViewStateInput): ReturnTicketViewState {
  if (!isReturnTicketSupportedBrand(brandId)) return EMPTY_VIEW_STATE
  if (!ticket && options.length === 0) return EMPTY_VIEW_STATE

  const currentOption = ticket ? getReturnTicketOptionByType(options, ticket.type) : null
  const ready = ticket ? isReturnTicketReady(ticket, nowMs) : false
  const repairing = Boolean(ticket && ready && !currentOption)
  const stateLabel = getStateLabel(ticket, ready, repairing)

  if (repairing) {
    return getVisibleViewState(
      currentOption,
      ready,
      repairing,
      stateLabel,
      'Pick a new ticket',
      'That path changed since you set it.',
    )
  }

  if (ready && currentOption) {
    return getVisibleViewState(
      currentOption,
      ready,
      repairing,
      stateLabel,
      'Return ticket ready',
      `Start with ${currentOption.title}.`,
    )
  }

  if (ticket) {
    return getVisibleViewState(
      currentOption,
      ready,
      repairing,
      stateLabel,
      'Next visit is set',
      `${ticket.label} set for next visit.`,
    )
  }

  return getVisibleViewState(
    currentOption,
    ready,
    repairing,
    stateLabel,
    'Pick your next first stop',
    'Set one lobby path for next visit.',
  )
}
