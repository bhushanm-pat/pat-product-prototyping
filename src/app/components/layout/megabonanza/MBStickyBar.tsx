/**
 * MBStickyBar — Promotional sticky banner above the bottom bar
 *
 * Production (frontend/b2-megabonanza-ui/src/components/StickyBar/):
 * - Shows for non-first-purchase users when SC is enabled
 * - Hidden on play and store pages
 * - Displays: "{GC amount} Gold Coins with free SC {SC amount} for {price}"
 * - Clicking triggers a buy event
 *
 * @see frontend/b2-megabonanza-ui/src/components/StickyBar/index.tsx
 */

import { useNavigate, useLocation } from 'react-router-dom'

/** Pages where the sticky bar is hidden (matching production excludedRoutes). */
const HIDDEN_ON = ['/game', '/shop']
const HIDDEN_ON_EXACT = new Set(['/', '/home'])

/**
 * Promotional sticky banner matching production StickyBar.
 * Shows a GC offer with bonus SC on lobby and non-game/shop pages.
 */
export function MBStickyBar() {
  const location = useLocation()
  const navigate = useNavigate()

  const isHidden =
    HIDDEN_ON_EXACT.has(location.pathname) || HIDDEN_ON.some((path) => location.pathname.startsWith(path))
  if (isHidden) return null

  const handleClick = () => {
    void navigate('/gold-coins')
  }

  return (
    <div className='mb-sticky-bar'>
      <button data-testid='mb-sticky-bar-offer' type='button' className='mb-sticky-bar__link' onClick={handleClick}>
        250,000 Gold Coins with free SC 35 for $9.99
      </button>
    </div>
  )
}

MBStickyBar.displayName = 'MBStickyBar'
