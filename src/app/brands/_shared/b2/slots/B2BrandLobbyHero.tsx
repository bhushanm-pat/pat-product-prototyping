import { Link } from 'react-router-dom'

import { useHorizontalScrollIndex } from '@/app/hooks/useHorizontalScrollIndex'
import { cn } from '@/app/utils/cn'

import { B2Icon } from './B2BrandChrome'
import type { B2BrandLayoutConfig } from './B2BrandLayoutData'

interface B2BrandLobbyHeroProps {
  config: B2BrandLayoutConfig
  scrolled: boolean
}

/**
 * Renders the B2 lobby banner carousel with scroll position dots.
 *
 * @param props - Lobby hero props.
 * @param props.config - Brand-specific B2 layout configuration with banner content.
 * @param props.scrolled - Applies the compact scrolled hero presentation when true.
 * @returns The B2 lobby hero carousel and active banner indicator.
 */
export function B2BrandLobbyHero({ config, scrolled }: B2BrandLobbyHeroProps) {
  const {
    ref: bannerScrollRef,
    activeIndex: activeBanner,
    handleScroll: handleBannerScroll,
  } = useHorizontalScrollIndex<HTMLDivElement>()

  return (
    <div className={cn('b2-brand-hero', scrolled && 'b2-brand-hero--scrolled')}>
      <div ref={bannerScrollRef} className='b2-brand-hero__scroll' onScroll={handleBannerScroll}>
        {config.banners.map((banner) => (
          <Link
            key={banner.id}
            data-testid={`${config.testIdPrefix}-lobby-banner`}
            to={banner.href}
            className={cn(
              `b2-brand-hero__card b2-brand-hero__card--${banner.variant}`,
              banner.image && 'b2-brand-hero__card--image',
            )}
          >
            {banner.image ? (
              <img src={banner.image} alt={banner.title} className='b2-brand-hero__image' draggable={false} />
            ) : (
              <>
                <span className='b2-brand-hero__icon'>
                  <B2Icon name={banner.icon} size={24} />
                </span>
                <span className='b2-brand-hero__eyebrow'>{banner.eyebrow}</span>
                <strong className='b2-brand-hero__title'>{banner.title}</strong>
                <span className='b2-brand-hero__copy'>{banner.copy}</span>
              </>
            )}
          </Link>
        ))}
      </div>
      <div className='b2-brand-hero__dots'>
        {config.banners.map((banner, index) => (
          <span
            key={banner.id}
            className={cn('b2-brand-hero__dot', index === activeBanner && 'b2-brand-hero__dot--active')}
          />
        ))}
      </div>
    </div>
  )
}
