import { B2BrandProfilePage } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { SPINDOO_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'

/** Spindoo profile baseline slot. */
export function SpindooProfilePage() {
  return <B2BrandProfilePage config={SPINDOO_B2_CONFIG} />
}

export default SpindooProfilePage
