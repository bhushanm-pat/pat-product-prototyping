/**
 * PackageGrid Component
 *
 * Two-column package grid with staggered spring entrance.
 * Grid position order: best mid-price comparison first, Micro ($0.99) last.
 */

import type { ShopNewOffer } from '@/app/types/shopNew'
import type { BrandId } from '@/app/brands'
import { m, type Variants } from 'motion/react'
import { PackageCard } from '../PackageCard/PackageCard'
import './PackageGrid.css'

export interface PackageGridProps {
  packages: ShopNewOffer[]
  onBuy: (offer: ShopNewOffer) => void
  onSelect: (offer: ShopNewOffer) => void
  brandId: BrandId
  selectedOfferId?: string | null
}

const gridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.15,
      staggerChildren: 0.06,
    },
  },
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 260, damping: 20 },
  },
}

/**
 * Renders the core Gold Coin package lineup.
 *
 * This section stays intentionally simple and scannable so users can compare
 * standard coin packages without bundle-style complexity.
 *
 * @param props - Component props
 * @param props.packages - Standard package offers to display
 * @param props.onBuy - Called when a package is selected
 * @returns The standard package section and offer grid
 *
 * @example
 * ```tsx
 * <PackageGrid packages={offers} onBuy={handleBuy} />
 * ```
 */
export function PackageGrid({ packages, onBuy, onSelect, brandId, selectedOfferId = null }: PackageGridProps) {
  return (
    <section className='sn-grid-section'>
      <div className='sn-grid-section__header'>
        <h2 className='sn-grid-section__title'>Gold Coin Packages</h2>
        <p className='sn-grid-section__subtitle'>
          Free SC is promotional and included with eligible Gold Coin packages.
        </p>
      </div>
      <m.div
        className='sn-grid'
        variants={gridVariants}
        initial={false}
        whileInView='visible'
        viewport={{ once: true, amount: 0.05 }}
      >
        {packages.map((pkg) => (
          <m.div key={pkg.id} variants={cardVariants}>
            <PackageCard
              offer={pkg}
              onBuy={onBuy}
              onSelect={onSelect}
              brandId={brandId}
              isSelected={selectedOfferId === pkg.id}
            />
          </m.div>
        ))}
      </m.div>
    </section>
  )
}
