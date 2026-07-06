/**
 * ProfilePage
 *
 * Route-level profile coordinator. Brand-owned profile slots render the
 * concrete logged-in settings implementation.
 */

import { useBrandSlot } from '@/app/brands'

/**
 * Displays the active brand's logged-in profile/settings page.
 *
 * @returns Active brand profile page
 *
 * @example
 * ```tsx
 * <ProfilePage />
 * ```
 */
export function ProfilePage() {
  const ProfilePageSlot = useBrandSlot('profile-page')

  if (!ProfilePageSlot) return null

  return <ProfilePageSlot />
}
