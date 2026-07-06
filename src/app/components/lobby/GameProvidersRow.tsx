/**
 * GameProvidersRow — Horizontal swipeable row of game provider SVG tiles
 *
 * Production uses GameGroupsBlock with SVG tiles (167×71) from CDN.
 * Each SVG is a self-contained tile with dark bg, rounded corners, and provider logo.
 * Same GameGroupsList pattern as themes.
 *
 * @see frontend/b2-megabonanza-ui/src/features/providers-list/config.ts
 */

import { useDragScroll } from '@/app/hooks/useDragScroll'

interface Provider {
  code: string
  title: string
  /** SVG filename under /assets/images/megabonanza/game-providers/ */
  svg: string
}

/** Providers with available SVG tiles (fantasma missing on CDN) */
const PROVIDERS: Provider[] = [
  { code: 'fugaso', title: 'Fugaso', svg: 'fugaso.svg' },
  { code: 'rubyplay', title: 'RubyPlay', svg: 'rubyplay.svg' },
  { code: '3oaksgaming', title: '3 Oaks Gaming', svg: '3oaksgaming.svg' },
  { code: 'pragmatic-play', title: 'Pragmatic Play', svg: 'pragmatic-play.svg' },
  { code: 'bgaming', title: 'BGaming', svg: 'bgaming.svg' },
  { code: 'habanero', title: 'Habanero', svg: 'habanero.svg' },
  { code: 'evoplay', title: 'Evoplay', svg: 'evoplay.svg' },
  { code: 'slotmill', title: 'Slotmill', svg: 'slotmill.svg' },
  { code: 'spade', title: 'Spade Gaming', svg: 'spade.svg' },
  { code: 'spinomenal', title: 'Spinomenal', svg: 'spinomenal.svg' },
]

/**
 * Renders the Game Providers Row mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function GameProvidersRow() {
  const { ref: dragScrollRef } = useDragScroll()

  return (
    <div className='provider-row'>
      <div className='provider-row__header-row'>
        <h3 className='provider-row__header'>Providers</h3>
        <button type='button' className='provider-row__show-all'>
          Show all
        </button>
      </div>
      <div className='provider-row__swimlane'>
        <div ref={dragScrollRef} className='provider-row__tiles'>
          {PROVIDERS.map((provider) => (
            <button key={provider.code} type='button' className='provider-row__tile' aria-label={provider.title}>
              <img
                src={`/assets/images/megabonanza/game-providers/${provider.svg}`}
                alt={provider.title}
                className='provider-row__tile-img'
                loading='lazy'
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
