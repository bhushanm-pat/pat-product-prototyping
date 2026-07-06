/**
 * CategoryNavigation Component
 *
 * Sticky category navigation with horizontal scrolling pills.
 */

import { useState } from 'react'
import { CategoryPill } from './CategoryPill'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { useBrandId } from '@/app/brands'

interface Category {
  id: string
  label: string
  href: string
  iconUrl?: string
}

interface CategoryNavigationProps {
  categories?: Category[]
  selectedId?: string
  onCategorySelect?: (id: string) => void
}

const MB_ICON = '/assets/images/megabonanza/category-icons'

/** PlayFame categories — standard social casino setup */
const playfameCategories: Category[] = [
  { id: 'lobby', label: 'Lobby', href: '/lobby' },
  { id: 'recommended', label: 'For You', href: '/recommended' },
  { id: 'popular', label: 'Popular', href: '/slots/popular' },
  { id: 'hold-and-win', label: 'Hold and Win', href: '/slots/hold-and-win' },
  { id: 'new', label: 'New', href: '/slots/new' },
  { id: 'slots', label: 'Slots', href: '/slots' },
]

/** MegaBonanza categories — matches megabonanza.com lobby pill navigation */
const megabonanzaCategories: Category[] = [
  { id: 'lobby', label: 'Lobby', href: '/lobby', iconUrl: `${MB_ICON}/home.svg` },
  { id: 'popular', label: 'Popular Games', href: '/slots/popular', iconUrl: `${MB_ICON}/popular_games.svg` },
  { id: 'hold-and-win', label: 'Hold & Win', href: '/slots/hold-and-win', iconUrl: `${MB_ICON}/hold_and_win.svg` },
  { id: 'live-casino', label: 'Social Live Casino', href: '/games/live-casino', iconUrl: `${MB_ICON}/live_casino.svg` },
  { id: 'classic', label: 'Classic', href: '/slots/classic', iconUrl: `${MB_ICON}/suit.svg` },
  { id: 'megaways', label: 'Megaways', href: '/slots/megaways', iconUrl: `${MB_ICON}/m.svg` },
  { id: 'gilded', label: 'Gilded Games', href: '/slots/gilded', iconUrl: `${MB_ICON}/gilded.svg` },
  { id: 'cascading', label: 'Cascading', href: '/slots/cascading', iconUrl: `${MB_ICON}/slingo.svg` },
  { id: 'new', label: 'New Releases', href: '/slots/new', iconUrl: `${MB_ICON}/new_releases.svg` },
  { id: 'slots', label: 'Slots', href: '/slots', iconUrl: `${MB_ICON}/slots.svg` },
  { id: 'feature', label: 'Feature', href: '/slots/feature', iconUrl: `${MB_ICON}/feature.svg` },
  {
    id: 'exclusive-gc',
    label: 'Exclusive GC Games',
    href: '/slots/exclusive-gc',
    iconUrl: `${MB_ICON}/exlusive_gc_games.svg`,
  },
  { id: 'unlimited', label: 'Unlimited Play', href: '/slots/unlimited', iconUrl: `${MB_ICON}/auto-mode.svg` },
]

const categoriesByBrand: Record<string, Category[]> = {
  playfame: playfameCategories,
  megabonanza: megabonanzaCategories,
}

/**
 * Renders the Category Navigation mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CategoryNavigation({ categories, selectedId = 'lobby', onCategorySelect }: CategoryNavigationProps) {
  const brandId = useBrandId()
  const brandCategories = categoriesByBrand[brandId] ?? playfameCategories
  const resolvedCategories = categories ?? brandCategories
  const [selected, setSelected] = useState(selectedId)
  const { ref: dragScrollRef } = useDragScroll()

  const handleSelect = (id: string) => {
    setSelected(id)
    onCategorySelect?.(id)
  }

  return (
    <div className='category-nav'>
      <div className='category-nav__border-top' />
      <div className='category-nav__sticky-wrapper'>
        <div className='category-nav__content'>
          <div className='category-nav__scroll-wrap'>
            <div ref={dragScrollRef} className='category-nav__scroll-container'>
              {resolvedCategories.map((category) => (
                <CategoryPill
                  data-testid='category-navigation-select'
                  key={category.id}
                  label={category.label}
                  href={category.href}
                  iconUrl={category.iconUrl}
                  isSelected={selected === category.id}
                  onClick={() => {
                    handleSelect(category.id)
                  }}
                />
              ))}
            </div>
          </div>
          <div className='category-nav__decorative-bg' />
        </div>
      </div>
    </div>
  )
}

export default CategoryNavigation
