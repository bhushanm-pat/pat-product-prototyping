import type { BrandShopPageSlotProps } from '@/app/brands/_slotTypes'
import { B2BrandShopPage } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { SPINDOO_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'

/** Spindoo shop baseline slot. */
export function SpindooShopPage(props: BrandShopPageSlotProps) {
  return <B2BrandShopPage config={SPINDOO_B2_CONFIG} {...props} />
}

export default SpindooShopPage
