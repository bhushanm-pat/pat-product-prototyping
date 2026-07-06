import type { BrandShopPageSlotProps } from '@/app/brands/_slotTypes'
import { B2BrandShopPage } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { ACE_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'

/** Ace shop baseline slot. */
export function AceShopPage(props: BrandShopPageSlotProps) {
  return <B2BrandShopPage config={ACE_B2_CONFIG} {...props} />
}

export default AceShopPage
