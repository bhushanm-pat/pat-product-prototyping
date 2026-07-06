/**
 * MBCategoryNavigation — Production web CategoriesSlider
 *
 * Production categories are driven by brands/megabonanza/config/categories.json.
 *
 * Uses SVG icons from /assets/images/megabonanza/category-icons/
 *
 * @see Production megabonanza.com category pills
 * @see frontend/b2-megabonanza-ui categories
 */

import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { cn } from '@/app/utils/cn'

interface MBCategory {
  id: string
  label: string
  href: string
  icon: string
}

const ICON_BASE = '/assets/images/megabonanza/category-icons'

const MB_CATEGORIES: MBCategory[] = [
  { id: 'lobby', label: 'Lobby', href: '/', icon: `${ICON_BASE}/home.svg` },
  { id: 'popular', label: 'Popular Games', href: '/games/slots/popular', icon: `${ICON_BASE}/popular_games.svg` },
  { id: 'hold-and-win', label: 'Hold & Win', href: '/games/slots/hold-and-win', icon: `${ICON_BASE}/hold_and_win.svg` },
  { id: 'live-casino', label: 'Social Live Casino', href: '/games/live-dealer', icon: `${ICON_BASE}/live_casino.svg` },
  { id: 'classic', label: 'Classic', href: '/games/slots/classic-games', icon: `${ICON_BASE}/suit.svg` },
  { id: 'megaways', label: 'Megaways', href: '/games/slots/megaways', icon: `${ICON_BASE}/m.svg` },
  { id: 'gilded', label: 'Gilded Games', href: '/games/slots/gilded-games', icon: `${ICON_BASE}/gilded.svg` },
  { id: 'cascading', label: 'Cascading', href: '/games/slots/cascading-n-tumble', icon: `${ICON_BASE}/slingo.svg` },
  { id: 'new-releases', label: 'New Releases', href: '/games/slots/newest', icon: `${ICON_BASE}/new_releases.svg` },
  { id: 'slots', label: 'Slots', href: '/games/slots', icon: `${ICON_BASE}/slots.svg` },
  { id: 'feature', label: 'Feature', href: '/games/slots/play-the-feature', icon: `${ICON_BASE}/feature.svg` },
  {
    id: 'exclusive-gc',
    label: 'Exclusive GC Games',
    href: '/games/slots/exclusive-gc',
    icon: `${ICON_BASE}/exlusive_gc_games.svg`,
  },
  {
    id: 'unlimited-play',
    label: 'Unlimited Play',
    href: '/games/slots/unlimited-play',
    icon: `${ICON_BASE}/auto-mode.svg`,
  },
  {
    id: 'independence',
    label: 'Independence',
    href: '/games/slots/spindependence-day',
    icon: `${ICON_BASE}/slots.svg`,
  },
  { id: 'favorites', label: 'Favorites', href: '/games/slots/favorites', icon: `${ICON_BASE}/top_game.svg` },
  { id: 'best-for-you', label: 'Best For You', href: '/games/slots/best-for-you', icon: `${ICON_BASE}/top_game.svg` },
  {
    id: 'santas-selection',
    label: "Santa's Selection",
    href: '/games/slots/santas-selection',
    icon: `${ICON_BASE}/slots.svg`,
  },
  { id: 'anniversary', label: 'Anniversary', href: '/games/slots/anniversary', icon: `${ICON_BASE}/slots.svg` },
  {
    id: 'recently-played',
    label: 'Recently Played',
    href: '/games/slots/recently-played',
    icon: `${ICON_BASE}/recently_played.svg`,
  },
  {
    id: 'recommended-new',
    label: 'Recommended New',
    href: '/games/slots/recommended-new',
    icon: `${ICON_BASE}/new_releases.svg`,
  },
]

/**
 * Renders the MBCategory Navigation mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function MBCategoryNavigation() {
  const location = useLocation()
  const navigate = useNavigate()
  const activeCategory = MB_CATEGORIES.find((category) => category.href === location.pathname)
  const [selected, setSelected] = useState(activeCategory?.id ?? 'lobby')
  const selectedCategoryId = activeCategory?.id ?? selected
  const { ref: dragScrollRef } = useDragScroll()

  return (
    <div className='category-nav mb-category-nav--sticky'>
      <div className='category-nav__border-top' />
      <div className='category-nav__sticky-wrapper'>
        <div className='category-nav__content'>
          <div className='category-nav__scroll-wrap'>
            <div ref={dragScrollRef} className='category-nav__scroll-container'>
              {MB_CATEGORIES.map((category) => (
                <div key={category.id} data-pill={category.href}>
                  <a
                    data-testid='mbcategory-navigation-a'
                    href={category.href}
                    className={cn(
                      'category-pill category-pill--with-icon',
                      selectedCategoryId === category.id && 'category-pill--selected',
                    )}
                    onClick={(e) => {
                      e.preventDefault()
                      setSelected(category.id)
                      void navigate(category.href)
                    }}
                  >
                    <span className='category-pill__icon'>
                      <img src={category.icon} alt='' width={16} height={16} />
                    </span>
                    <span className='category-pill__label'>{category.label}</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
          <div className='category-nav__decorative-bg' />
        </div>
      </div>
    </div>
  )
}
