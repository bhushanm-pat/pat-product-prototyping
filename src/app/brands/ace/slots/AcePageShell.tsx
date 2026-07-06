import type { BrandPageShellSlotProps } from '@/app/brands/_slotTypes'
import { B2BrandPageLayout } from '@/app/brands/_shared/b2/slots/B2BrandLayout'
import { ACE_B2_CONFIG } from '@/app/brands/_shared/b2/slots/B2BrandLayoutData'

/** Ace page shell baseline slot. */
export function AcePageShell(props: BrandPageShellSlotProps) {
  return <B2BrandPageLayout config={ACE_B2_CONFIG} {...props} />
}

export default AcePageShell
