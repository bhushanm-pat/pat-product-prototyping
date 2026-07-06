/**
 * URL State Sync Appliers
 *
 * Stable public exports for applying parsed URL parameters to Zustand stores.
 *
 * @module hooks/urlStateSyncAppliers
 */

import type { UrlParams } from '@/utils/urlParams'
import { applyBoStoreParams } from './url-sync/boUrlApplier'
import { applyCreatorParams } from './url-sync/creatorApplier'
import { applyDialogParams } from './url-sync/dialogApplier'
import { applyBackofficeLayoutParams, applyLayoutParams } from './url-sync/layoutApplier'
import { applyProfileParams } from './url-sync/profileApplier'

/**
 * Applies layout and brand URL parameters.
 *
 * @param params - Parsed URL parameters.
 */
export { applyLayoutParams }

/**
 * Applies creator URL parameters.
 *
 * @param params - Parsed URL parameters.
 */
export { applyCreatorParams }

/**
 * Applies dialog and app-feature URL parameters.
 *
 * @param params - Parsed URL parameters.
 */
export { applyDialogParams }

/**
 * Applies profile deep-link URL parameters.
 *
 * @param params - Parsed URL parameters.
 */
export { applyProfileParams }

/**
 * Applies backoffice URL parameters while preserving legacy layout side effects.
 *
 * @param params - Parsed URL parameters.
 */
export function applyBoParams(params: Partial<UrlParams>) {
  applyBackofficeLayoutParams(params)
  applyBoStoreParams(params)
}
