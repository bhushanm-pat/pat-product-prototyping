import type { BrandGameHeaderSlotProps } from '@/app/brands/_slotTypes'
import { B2BrandGameHeader } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { SPINDOO_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'

/** Spindoo in-game header baseline slot. */
export function SpindooGameHeader(props: BrandGameHeaderSlotProps) {
  return <B2BrandGameHeader config={SPINDOO_B2_CONFIG} {...props} />
}

export default SpindooGameHeader
