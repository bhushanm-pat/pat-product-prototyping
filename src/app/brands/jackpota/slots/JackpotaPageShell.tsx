import type { BrandPageShellSlotProps } from '@/app/brands/_slotTypes'

import { JackpotaPageLayout } from './JackpotaLayout'

/**
 * Renders the Jackpota Page Shell mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaPageShell({ children, title, showBack = true }: BrandPageShellSlotProps) {
  return (
    <JackpotaPageLayout title={title} showBack={showBack}>
      {children}
    </JackpotaPageLayout>
  )
}

export default JackpotaPageShell
