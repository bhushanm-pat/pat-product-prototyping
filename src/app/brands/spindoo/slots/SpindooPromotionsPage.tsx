import type { BrandPromotionsPageSlotProps } from '@/app/brands/_slotTypes'
import { B2BrandPromotionsPage } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { SPINDOO_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'

/** Spindoo promotions baseline slot. */
export function SpindooPromotionsPage(props: BrandPromotionsPageSlotProps) {
  return <B2BrandPromotionsPage config={SPINDOO_B2_CONFIG} {...props} />
}

export default SpindooPromotionsPage
