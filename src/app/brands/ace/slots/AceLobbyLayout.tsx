import { B2BrandLobbyLayout } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { ACE_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'
import { PlayPaceCard } from '@/app/components/play-pace'
import { ReturnTicketCard } from '@/app/components/return-ticket'
import mockAceLobbyData from '@/app/data/lobby/mockAceLobbyData'

/** Ace lobby baseline slot. */
export function AceLobbyLayout() {
  return (
    <B2BrandLobbyLayout
      config={ACE_B2_CONFIG}
      data={mockAceLobbyData}
      prototypeRail={
        <>
          <PlayPaceCard />
          <ReturnTicketCard />
        </>
      }
    />
  )
}

export default AceLobbyLayout
