import { useBrandSlot } from '@/app/brands'
import { NewProfilePrototype } from './components'

/**
 * Renders the New Profile Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function NewProfilePage() {
  const PageShellSlot = useBrandSlot('page-shell')

  if (!PageShellSlot) return null

  return (
    <PageShellSlot title='My Profile' showBack playfameHeader='none'>
      <NewProfilePrototype />
    </PageShellSlot>
  )
}

export default NewProfilePage
