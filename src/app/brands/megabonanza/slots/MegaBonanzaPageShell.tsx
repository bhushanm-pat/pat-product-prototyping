import { MBPageLayout } from '@/app/components/layout/megabonanza/MBPageLayout'

import type { BrandPageShellSlotProps } from '@/app/brands/_slotTypes'

/**
 * Renders the Mega Bonanza Page Shell mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function MegaBonanzaPageShell({ children, title, showBack = true }: BrandPageShellSlotProps) {
  return (
    <MBPageLayout title={title} showBack={showBack}>
      {children}
    </MBPageLayout>
  )
}

export default MegaBonanzaPageShell
