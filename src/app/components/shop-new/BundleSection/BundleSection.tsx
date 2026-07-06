/**
 * BundleSection Component
 *
 * Section title + 3 BundleCard components.
 * Slides up on entrance with delay.
 */

import type { BundleOffer } from '@/app/types/shopNew'
import { useBrand } from '@/app/brands'
import { m, type Variants } from 'motion/react'
import { BundleCard } from '../BundleCard/BundleCard'
import './BundleSection.css'

const listVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
}

const itemVariants: Variants = {
  hidden: { y: 30, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: 'easeOut' } },
}

function formatRewardTypes(types: string[]): string {
  if (types.length <= 1) return types[0] ?? ''
  if (types.length === 2) return `${types[0] ?? ''} and ${types[1] ?? ''}`
  return `${types.slice(0, -1).join(', ')}, and ${types.at(-1) ?? ''}`
}

export interface BundleSectionProps {
  bundles: BundleOffer[]
  onBuy: (offer: BundleOffer) => void
}

/**
 * Renders the bonus-heavy bundle section.
 *
 * Bundles are presented separately from standard packages so their extra rewards
 * are easier to understand and never get confused with simple top-ups.
 *
 * @param props - Component props
 * @param props.bundles - Bundle offers that include extra rewards
 * @param props.onBuy - Called when a bundle is selected
 * @returns The bundle section and list of bundle cards
 *
 * @example
 * ```tsx
 * <BundleSection bundles={bundles} onBuy={handleBuyBundle} />
 * ```
 */
export function BundleSection({ bundles, onBuy }: BundleSectionProps) {
  const brand = useBrand()
  const rewardTypes = [
    bundles.some((bundle) => bundle.freeSpins > 0) && 'Free SC Spins',
    bundles.some((bundle) => bundle.hasWheel) && 'Random Rewards',
    bundles.some((bundle) => bundle.cardPacks.length > 0) && 'select Card Packs',
  ].filter((type): type is string => Boolean(type))
  const rewardLeadIn = formatRewardTypes(rewardTypes) || 'Bonus rewards'

  return (
    <section className='sn-bundles'>
      <div className='sn-bundles__header'>
        <span className='sn-bundles__eyebrow'>More for your money</span>
        <h2 className='sn-bundles__title'>Value Bundles</h2>
        <p className='sn-bundles__subtitle'>
          {rewardLeadIn} included with {brand.label} bundles.
        </p>
      </div>
      <m.div
        className='sn-bundles__list'
        variants={listVariants}
        initial='hidden'
        whileInView='visible'
        viewport={{ once: true, amount: 0.15 }}
      >
        {bundles.map((bundle) => (
          <m.div key={bundle.id} variants={itemVariants}>
            <BundleCard offer={bundle} onBuy={onBuy} />
          </m.div>
        ))}
      </m.div>
    </section>
  )
}
