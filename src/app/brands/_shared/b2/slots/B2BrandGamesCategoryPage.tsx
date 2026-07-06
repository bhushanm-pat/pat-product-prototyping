import { GamesCategoryContent } from '@/app/components/lobby/GamesCategoryContent'
import { useResolvedLobbyCategory } from '@/app/hooks/useResolvedLobbyCategory'

import { B2BrandCategoryNavigation, B2BrandPageLayout } from './B2BrandChrome'
import type { B2BrandLayoutConfig } from './B2BrandLayoutData'

/**
 * Renders the shared B2 games category page inside the B2 page shell.
 *
 * @param props - Games category page props.
 * @param props.config - Brand-specific B2 layout configuration.
 * @returns The resolved games category content with B2 category navigation.
 */
export function B2BrandGamesCategoryPage({ config }: { config: B2BrandLayoutConfig }) {
  const category = useResolvedLobbyCategory()

  return (
    <B2BrandPageLayout config={config} title={category.title} showBack activeBottomNav='games'>
      <GamesCategoryContent category={category} categoryNav={<B2BrandCategoryNavigation config={config} />} />
    </B2BrandPageLayout>
  )
}
