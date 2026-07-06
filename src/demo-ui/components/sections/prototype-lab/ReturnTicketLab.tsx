/**
 * Return Ticket demo controls: plan, mature, and clear the comeback ticket.
 */

import React from 'react'
import type { BrandId } from '@/app/brands/_types'
import { isReturnTicketSupportedBrand } from '@/app/data/prototypes/returnTicket'
import { useReturnTicketActions, useReturnTicketForBrand } from '@/app/stores/features/prototypes/useReturnTicketStore'
import { Button } from '@/demo-ui/components/ui/Button'
import { LabFeaturePanel } from '@/demo-ui/components/sections/prototype-lab/LabFeaturePanel'

interface ReturnTicketLabProps {
  brandId: BrandId
}

function formatDueAt(ms: number): string {
  return new Date(ms).toLocaleString()
}

/**
 * Renders Return Ticket demo controls for the active brand.
 *
 * @returns Prototype Lab block for the Return Ticket comeback planner.
 */
export const ReturnTicketLab: React.FC<ReturnTicketLabProps> = ({ brandId }) => {
  const ticket = useReturnTicketForBrand(brandId)
  const { planTicket, setTicketDueAt, clearTicket } = useReturnTicketActions()
  const supported = isReturnTicketSupportedBrand(brandId)

  return (
    <LabFeaturePanel
      title={`Return Ticket — ${brandId}`}
      rows={[
        {
          label: 'Ticket',
          value: !supported ? 'unsupported brand' : (ticket?.label ?? 'none planned'),
        },
        {
          label: 'Due',
          value: ticket ? formatDueAt(ticket.dueAt) : '—',
        },
      ]}
    >
      <Button
        variant='primary'
        data-testid='lab-return-ticket-plan'
        disabled={!supported}
        onClick={() => {
          planTicket(brandId, 'daily-bonus', 'Daily bonus pickup')
        }}
      >
        Plan daily-bonus ticket
      </Button>
      <Button
        variant='secondary'
        data-testid='lab-return-ticket-mature'
        disabled={!supported || !ticket}
        onClick={() => {
          setTicketDueAt(brandId, Date.now() - 1_000)
        }}
      >
        Make due now
      </Button>
      <Button
        variant='secondary'
        data-testid='lab-return-ticket-clear'
        disabled={!supported || !ticket}
        onClick={() => {
          clearTicket(brandId)
        }}
      >
        Clear ticket
      </Button>
    </LabFeaturePanel>
  )
}
