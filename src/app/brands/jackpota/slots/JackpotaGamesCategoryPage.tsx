import { GamesCategoryContent } from '@/app/components/lobby/GamesCategoryContent'
import { useResolvedLobbyCategory } from '@/app/hooks/useResolvedLobbyCategory'

import { JackpotaCategoryNavigation, JackpotaPageLayout } from './JackpotaLayout'

/**
 * Renders the Jackpota Games Category Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function JackpotaGamesCategoryPage() {
  const category = useResolvedLobbyCategory()

  return (
    <JackpotaPageLayout title={category.title} showBack activeBottomNav='games'>
      <GamesCategoryContent category={category} categoryNav={<JackpotaCategoryNavigation />} />
    </JackpotaPageLayout>
  )
}

export default JackpotaGamesCategoryPage
