import { Divider } from '@/backoffice/components/ui'
import { SectionHeader } from '@/backoffice/components/pages/lotteries/templateFormComponents'
import type { ActiveTicketEventRow } from '@/backoffice/components/pages/lotteries/ticketEventsHelpers'

interface TicketEventCalculatorSectionProps {
  activeEventRows: ActiveTicketEventRow[]
}

/** Renders the ticket event test calculator active-events summary. */
export function TicketEventCalculatorSection({ activeEventRows }: TicketEventCalculatorSectionProps) {
  return (
    <>
      <Divider variant='info' />
      <SectionHeader title='Test Calculator' hint='Test how events stack for a sample action' />
      <div className='bg-bo-gray-50 rounded-lg p-4'>
        <p className='text-sm text-bo-text-secondary'>
          Events are <strong>additive</strong>. All matching events will stack to calculate total tickets earned.
          {activeEventRows.length === 0 && (
            <span className='text-bo-amber-500 ml-2'>No active events - users will earn 0 tickets.</span>
          )}
        </p>
        {activeEventRows.length > 0 && (
          <div className='mt-2 text-sm'>
            <strong>Active events:</strong>
            <ul className='list-disc list-inside mt-1'>
              {activeEventRows.map((row) => (
                <li key={row.id}>
                  {row.label}
                  {row.filterSummary}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  )
}
