/**
 * Creator URL State Applier
 *
 * Applies creator-mode URL parameters to the creator store.
 *
 * @module hooks/url-sync/creatorApplier
 */

import type { UrlParams } from '@/utils/urlParams'
import { useCreatorStore } from '@/app/stores/features/useCreatorStore'
import { isBrandFeatureAvailable, useBrandStore } from '@/app/brands'

function disableCreatorState(): void {
  useCreatorStore.getState().resetUnavailableCreatorState()
}

/**
 * Applies creator URL parameters to the creator store.
 *
 * @param params - Parsed URL parameters.
 */
export function applyCreatorParams(params: Partial<UrlParams>) {
  const activeBrandId = useBrandStore.getState().activeBrandId
  if (!isBrandFeatureAvailable(activeBrandId, 'creators-swimlane')) {
    disableCreatorState()
    return
  }

  const store = useCreatorStore.getState()

  if (params.cm !== undefined) {
    store.setCreatorMode(params.cm)
  }

  if (params.cs !== undefined) {
    store.setStreaming(params.cs)
  }

  if (params.sm !== undefined) {
    store.setStreamingMethod(params.sm === 'w' ? 'webrtc' : 'rtmp')
  }

  if (params.v !== undefined && params.v >= 0) {
    store.setPlayTogetherViewers(params.v)
  }
}
