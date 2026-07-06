import { GamesCategoryContent } from '@/app/components/lobby/GamesCategoryContent'
import { MBCategoryNavigation } from '@/app/components/lobby/MBCategoryNavigation'
import { MBPageLayout } from '@/app/components/layout/megabonanza/MBPageLayout'
import { useResolvedLobbyCategory } from '@/app/hooks/useResolvedLobbyCategory'

/**
 * MegaBonanza games category page baseline.
 *
 * @returns MegaBonanza category page
 *
 * @example
 * ```tsx
 * <MegaBonanzaGamesCategoryPage />
 * ```
 */
export function MegaBonanzaGamesCategoryPage() {
  const category = useResolvedLobbyCategory()

  return (
    <MBPageLayout title={category.title} showBack>
      <GamesCategoryContent category={category} categoryNav={<MBCategoryNavigation />} />
    </MBPageLayout>
  )
}

export default MegaBonanzaGamesCategoryPage
