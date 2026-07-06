import { JackpotBanner } from './JackpotBanner'
import { mockJackpotData } from './mockJackpotData'
import { useDragScroll } from '@/app/hooks/useDragScroll'

interface JackpotBannersListProps {
  showSC?: boolean
}

/**
 * Renders the Jackpot Banners List mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const JackpotBannersList = ({ showSC = true }: JackpotBannersListProps) => {
  const { ref: dragScrollRef } = useDragScroll()

  return (
    // Horizontal scroll container for jackpot banners
    <div ref={dragScrollRef} className='overflow-x-auto overscroll-x-contain overflow-y-hidden scrollbar-hide'>
      <div className='flex gap-3 px-4 py-3'>
        {/* SC Jackpot Banner - shown first (matches prod) */}
        {showSC && <JackpotBanner type='SC' data={mockJackpotData.SC} decimalPoints={2} />}

        {/* GC Jackpot Banner */}
        <JackpotBanner type='GC' data={mockJackpotData.GC} decimalPoints={0} />
      </div>
    </div>
  )
}
