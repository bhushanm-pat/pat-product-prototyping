import type { BrandShopPageSlotProps } from '@/app/brands/_slotTypes'
import { MBPageLayout } from '@/app/components/layout/megabonanza/MBPageLayout'
import { MBShopLayout } from '@/app/components/shop/mb-shop/MBShopLayout'

/**
 * Renders the Mega Bonanza Shop Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function MegaBonanzaShopPage({ onBuy }: BrandShopPageSlotProps) {
  return (
    <MBPageLayout title='Gold Coins' showBack>
      <MBShopLayout onBuy={onBuy} />
    </MBPageLayout>
  )
}

export default MegaBonanzaShopPage
