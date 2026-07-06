import type { BrandPageShellSlotProps } from '@/app/brands/_slotTypes'
import { B2BrandPageLayout } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { SPINDOO_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'

/** Spindoo page shell baseline slot. */
export function SpindooPageShell(props: BrandPageShellSlotProps) {
  return <B2BrandPageLayout config={SPINDOO_B2_CONFIG} {...props} />
}

export default SpindooPageShell
