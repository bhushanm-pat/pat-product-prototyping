import { B2BrandLobbyLayout } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { SPINDOO_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'
import { PlayPaceCard } from '@/app/components/play-pace'
import { ReturnTicketCard } from '@/app/components/return-ticket'
import mockSpindooLobbyData from '@/app/data/lobby/mockSpindooLobbyData'

/** Spindoo lobby baseline slot. */
export function SpindooLobbyLayout() {
  return (
    <B2BrandLobbyLayout
      config={SPINDOO_B2_CONFIG}
      data={mockSpindooLobbyData}
      prototypeRail={
        <>
          <PlayPaceCard />
          <ReturnTicketCard />
        </>
      }
    />
  )
}

export default SpindooLobbyLayout
