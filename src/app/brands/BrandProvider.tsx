/**
 * BrandProvider
 *
 * Provides the active brand to the component tree via context.
 * Persists brand selection to localStorage.
 *
 * @module brands/BrandProvider
 */

import { type ReactNode, useEffect } from 'react'

import { BrandContext } from './_context'
import type { BrandId } from './_types'
import { getBrand, getDefaultBrand, isBrandFeatureAvailable } from './_registry'
import { useBrandStore } from './brandStore'
import { useCreatorStore } from '@/app/stores/features/useCreatorStore'

function cleanupPlayFameOnlyCreatorState(brandId: BrandId): void {
  if (isBrandFeatureAvailable(brandId, 'creators-swimlane')) return

  useCreatorStore.getState().resetUnavailableCreatorState()
}

interface BrandProviderProps {
  children: ReactNode
}

/**
 * Provides the active brand definition to the component tree.
 */
export function BrandProvider({ children }: BrandProviderProps) {
  const activeBrandId = useBrandStore((s) => s.activeBrandId)

  const brand = getBrand(activeBrandId) ?? getDefaultBrand()

  useEffect(() => {
    cleanupPlayFameOnlyCreatorState(brand.id)
  }, [brand.id])

  return <BrandContext value={brand}>{children}</BrandContext>
}
