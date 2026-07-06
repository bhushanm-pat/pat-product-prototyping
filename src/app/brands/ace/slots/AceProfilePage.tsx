import { B2BrandProfilePage } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { ACE_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'

/** Ace profile baseline slot. */
export function AceProfilePage() {
  return <B2BrandProfilePage config={ACE_B2_CONFIG} />
}

export default AceProfilePage
