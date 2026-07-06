import { useEffect, useState, useRef } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { useTicketBalance } from '@/app/stores/features/useLotteryStore'
import { sx } from '@/shared/utils/sx'

interface Toast {
  id: string
  amount: number
}

/**
 * Renders the Ticket Earning Toast mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function TicketEarningToast() {
  const { sessionTickets } = useTicketBalance()
  const prevTicketsRef = useRef(sessionTickets)
  const nextToastIdRef = useRef(0)
  const [toasts, setToasts] = useState<Toast[]>([])
  const { scheduleTimeout: scheduleToastTimeout } = useTimeoutRegistry()

  useEffect(() => {
    const diff = sessionTickets - prevTicketsRef.current
    prevTicketsRef.current = sessionTickets

    if (diff > 0) {
      const id = `ticket-toast-${String(nextToastIdRef.current)}`
      nextToastIdRef.current += 1
      setToasts((prev) => [...prev, { id, amount: diff }])

      scheduleToastTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 2000)
    }
  }, [sessionTickets, scheduleToastTimeout])

  return (
    <div
      className='absolute left-1/2 -translate-x-1/2 pointer-events-none z-[100] flex flex-col items-center gap-2'
      style={sx({ top: '120px' })} // Positioned below the header/tournament widget
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <m.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className='flex items-center gap-2 px-4 py-2 bg-surface-overlay backdrop-blur-md rounded-full border border-accent-primary shadow-glow-cyan'
          >
            <img
              src='/assets/images/lottery/tickets/ticket-regular.webp'
              className='w-6 h-6 object-contain'
              alt='Ticket'
            />
            <span className='text-white font-bold text-sm text-shadow-sm'>+{toast.amount} Tickets</span>
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
