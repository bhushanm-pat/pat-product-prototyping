/**
 * BrandSwitcher — Dropdown for switching between brands in the demo-ui toolbar.
 * Uses the same DropdownMenu pattern as the VIEW menu in EditorTopBar.
 */

import { useEffect, useMemo } from 'react'
import { Button } from '../ui/Button'
import { DropdownMenu } from '../ui/DropdownMenu'
import { getAllBrands, getDefaultBrand, useBrandSelection } from '@/app/brands'
import { syncCurrentDemoShareUrl } from '@/demo-ui/lib/currentShareUrl'

interface BrandSwitcherProps {
  compact?: boolean
}

/**
 * Renders the Brand Switcher mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function BrandSwitcher({ compact = false }: BrandSwitcherProps) {
  const { activeBrandId, setBrand } = useBrandSelection()
  const brands = getAllBrands()
  const activeBrand = brands.find((brand) => brand.id === activeBrandId)
  const fallbackBrand = activeBrand ?? getDefaultBrand()

  useEffect(() => {
    if (activeBrand === undefined) {
      setBrand(fallbackBrand.id)
    }
  }, [activeBrand, fallbackBrand.id, setBrand])

  const brandItems = useMemo(
    () =>
      brands.map((brand) => ({
        checked: fallbackBrand.id === brand.id,
        label: brand.label,
        'data-testid': `brand-item-${brand.id}`,
        onClick: () => {
          setBrand(brand.id)
          syncCurrentDemoShareUrl()
        },
      })),
    [brands, fallbackBrand.id, setBrand],
  )

  const activeLabel = fallbackBrand.label
  const triggerLabel = compact ? (fallbackBrand.abbreviation ?? fallbackBrand.label) : fallbackBrand.label

  return (
    <DropdownMenu
      trigger={
        <Button
          ariaLabel={`Switch brand, current ${activeLabel}`}
          variant='ghost'
          size='sm'
          data-testid='brand-switcher'
          className={`min-w-max shrink-0 whitespace-nowrap py-1 font-medium tracking-wide ${compact ? 'px-1.5' : 'px-2'}`}
        >
          {triggerLabel.toUpperCase()}
        </Button>
      }
      items={brandItems}
      id='brand-switcher'
      className='min-w-max shrink-0'
    />
  )
}
