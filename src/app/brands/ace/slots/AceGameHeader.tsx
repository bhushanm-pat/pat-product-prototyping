import type { BrandGameHeaderSlotProps } from '@/app/brands/_slotTypes'
import { B2BrandGameHeader } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { ACE_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'

/** Ace in-game header baseline slot. */
export function AceGameHeader(props: BrandGameHeaderSlotProps) {
  return <B2BrandGameHeader config={ACE_B2_CONFIG} {...props} />
}

export default AceGameHeader
