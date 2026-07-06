/**
 * SpecialOffersSection Component
 *
 * Premium lead offer section at the top of the shop.
 * The first offer gets full-width conversion weight; remaining offers stay dense.
 *
 * @param props - Component props
 * @param props.offers - Special offer configs to display
 * @param props.onBuy - Called when a card is tapped
 * @returns The special offers section
 *
 * @example
 * ```tsx
 * <SpecialOffersSection offers={specialOffers} onBuy={handleBuy} />
 * ```
 */

import type { SpecialOfferConfig } from '@/app/types/shopNew'
import { m, type Variants } from 'motion/react'
import { SpecialOfferCard } from '../SpecialOfferCard/SpecialOfferCard'
import './SpecialOffersSection.css'

export interface SpecialOffersSectionProps {
  /** Special offers to display */
  offers: SpecialOfferConfig[]
  /** Called when a card's buy action is triggered */
  onBuy: (config: SpecialOfferConfig) => void
}

const sectionVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.1,
      staggerChildren: 0.08,
    },
  },
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 260, damping: 22 },
  },
}

/**
 * Renders the Special Offers Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function SpecialOffersSection({ offers, onBuy }: SpecialOffersSectionProps) {
  if (offers.length === 0) return null

  const featuredOffer = offers[0]
  const secondaryOffers = offers.slice(1)

  if (!featuredOffer) return null

  return (
    <section className='sn-specials'>
      <div className='sn-specials__header'>
        <h2 className='sn-specials__title'>Featured Gold Coin Package</h2>
        <span className='sn-specials__trust'>Secure checkout</span>
      </div>

      <m.div className='sn-specials__stack' variants={sectionVariants} initial='hidden' animate='visible'>
        <m.div className='sn-specials__hero' variants={cardVariants}>
          <SpecialOfferCard config={featuredOffer} onBuy={onBuy} layout='hero' />
        </m.div>

        {secondaryOffers.length > 0 && (
          <div className='sn-specials__secondary'>
            {secondaryOffers.map((config) => (
              <m.div key={config.offer.id} variants={cardVariants}>
                <SpecialOfferCard config={config} onBuy={onBuy} layout='compact' />
              </m.div>
            ))}
          </div>
        )}
      </m.div>
    </section>
  )
}
