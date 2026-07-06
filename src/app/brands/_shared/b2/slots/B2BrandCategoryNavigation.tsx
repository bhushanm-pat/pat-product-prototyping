import { useLocation, useNavigate } from 'react-router-dom'

import { useDragScroll } from '@/app/hooks/useDragScroll'
import { cn } from '@/app/utils/cn'

import { isActivePath } from './B2BrandChromeModel'
import { B2Icon } from './B2BrandIcons'
import type { B2BrandLayoutConfig } from './B2BrandLayoutData'

/** Props for the B2 brand category navigation. */
export interface B2BrandCategoryNavigationProps {
  /** Brand-specific B2 layout configuration. */
  config: B2BrandLayoutConfig
}

/**
 * Renders the horizontally draggable B2 category navigation.
 *
 * @param props - Category navigation props.
 * @param props.config - Brand-specific B2 layout configuration.
 * @returns B2 category navigation pills with active route state.
 */
export function B2BrandCategoryNavigation({ config }: B2BrandCategoryNavigationProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { ref: dragScrollRef } = useDragScroll()

  return (
    <div className='b2-brand-category-nav'>
      <div ref={dragScrollRef} className='b2-brand-category-nav__scroll'>
        {config.categoryLinks.map((link) => (
          <a
            key={link.id}
            data-testid={`${config.testIdPrefix}-category-navigation-${link.id}`}
            href={link.href}
            className={cn(
              'b2-brand-category-pill',
              isActivePath(location.pathname, link.href) && 'b2-brand-category-pill--active',
            )}
            onClick={(event) => {
              event.preventDefault()
              void navigate(link.href)
            }}
          >
            <span className='b2-brand-category-pill__icon'>
              <B2Icon name={link.icon} size={16} />
            </span>
            <span className='b2-brand-category-pill__label'>{link.label}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
