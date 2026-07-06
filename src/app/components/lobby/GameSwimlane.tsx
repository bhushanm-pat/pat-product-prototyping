import { Link } from 'react-router-dom'
import { ProductTile } from './ProductTile'
import { useDragScroll } from '@/app/hooks/useDragScroll'

interface Product {
  code: string
  title: string
  supplierCode: string
  tags?: string[]
  thumbnailPath?: string
}

interface GameSwimlaneProps {
  title: string
  icon?: string
  products: Product[]
  categoryCode: string
  style?: 'small' | 'large' | 'heading' | 'default'
  lines?: number
  showViewAll?: boolean
  viewAllText?: string
  viewAllHref?: string
}

/**
 * GameSwimlane - Horizontal scrolling row of game tiles
 *
 * Matches production megabonanza.com mobile layout:
 * - GameRow container with header (title + Show all link)
 * - Swimlane with horizontal scroll containing game tiles
 * - No arrow navigation on mobile (arrows are desktop-only)
 *
 * @see frontend/b2-megabonanza-ui game row components
 */
export const GameSwimlane = ({
  title,
  products,
  categoryCode,
  style = 'default',
  lines = 1,
  showViewAll = true,
  viewAllText = 'View all',
  viewAllHref,
}: GameSwimlaneProps) => {
  const { ref: dragScrollRef } = useDragScroll()

  // Map style prop to CSS class
  const styleMap: Record<string, string> = { large: 'style-large', small: 'style-small', heading: 'style-heading' }
  const styleClass = styleMap[style] ?? ''
  const linesClass = lines > 1 ? `lines-${String(lines)}` : ''

  return (
    <div className='game-row' data-category={categoryCode}>
      {/* Header with title and Show all link */}
      <div className='game-row__header'>
        <h3 className='game-row__title' data-test={`title-${title}`}>
          {title}
        </h3>
        {showViewAll && viewAllHref ? (
          <Link
            className='game-row__link'
            data-testid={`show-all-${categoryCode}`}
            data-test={`show-all-${title}`}
            title={`View all ${title}`}
            to={viewAllHref}
          >
            {viewAllText}
          </Link>
        ) : null}
      </div>

      {/* Swimlane - horizontal scroll container */}
      <div className='game-row__swimlane'>
        <div ref={dragScrollRef} className={`game-row__tiles ${styleClass} ${linesClass}`}>
          {products.map((product) => (
            <ProductTile
              key={product.code}
              code={product.code}
              title={product.title}
              supplierCode={product.supplierCode}
              tags={product.tags}
              thumbnailPath={product.thumbnailPath}
              styleVariant={style === 'heading' ? 'default' : style}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
