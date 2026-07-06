import type { BrandPromotionsPageSlotProps } from '@/app/brands/_slotTypes'
import { B2BrandPromotionsPage } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { ACE_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'

/** Ace promotions baseline slot. */
export function AcePromotionsPage(props: BrandPromotionsPageSlotProps) {
  return <B2BrandPromotionsPage config={ACE_B2_CONFIG} {...props} />
}

export default AcePromotionsPage
