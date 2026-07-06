import type { ReactNode } from 'react'

import { ProductTile } from '@/app/components/lobby/ProductTile'
import type { ResolvedLobbyCategory } from '@/app/data/getLobbyGames'

export interface GamesCategoryContentProps {
  /** Resolved category to render. */
  category: ResolvedLobbyCategory
  /** Optional brand-owned navigation rendered above the grid. */
  categoryNav?: ReactNode
}

/**
 * Shared game category grid content.
 *
 * @param props - Category data and optional brand navigation
 * @returns Game category content
 *
 * @example
 * ```tsx
 * <GamesCategoryContent category={category} />
 * ```
 */
export function GamesCategoryContent({ category, categoryNav }: GamesCategoryContentProps) {
  return (
    <div className='games-category-page'>
      {categoryNav}

      {category.products.length > 0 ? (
        <div className='games-category-page__grid'>
          {category.products.map((product) => (
            <ProductTile
              key={product.code}
              code={product.code}
              title={product.title}
              supplierCode={product.supplierCode}
              tags={product.tags}
              thumbnailPath={product.thumbnailPath}
            />
          ))}
        </div>
      ) : (
        <div className='games-category-page__empty'>
          <p className='games-category-page__empty-title'>No games yet</p>
          <p className='games-category-page__empty-copy'>Games you add here will appear in this category.</p>
        </div>
      )}
    </div>
  )
}

export default GamesCategoryContent
