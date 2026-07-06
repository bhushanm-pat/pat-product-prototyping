/**
 * PromotionsPage
 *
 * Route-level promotions coordinator. Brand-owned promotion slots render the
 * concrete logged-in SC-mode implementation.
 */

import { useParams } from 'react-router-dom'

import { useBrandSlot } from '@/app/brands'

/**
 * Displays the active brand's promotions landing/detail page.
 *
 * @returns Active brand promotions page
 *
 * @example
 * ```tsx
 * <PromotionsPage />
 * ```
 */
export function PromotionsPage() {
  const { id } = useParams<{ id: string }>()
  const PromotionsPageSlot = useBrandSlot('promotions-page')

  if (!PromotionsPageSlot) return null

  return <PromotionsPageSlot promoId={id} />
}
