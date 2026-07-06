/**
 * URL State Sync Hook
 *
 * Applies URL parameters to stores on initial app load.
 * This enables shareable URLs that configure the mock into specific states.
 *
 * @example
 * // In main.tsx or top-level component
 * useUrlStateSync()
 *
 * @module hooks/useUrlStateSync
 */

import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { parseUrlParams } from '@/utils/urlParams'
import { useLayoutStore } from '@/stores/layoutStore'
import {
  applyLayoutParams,
  applyCreatorParams,
  applyDialogParams,
  applyBoParams,
  applyProfileParams,
} from './urlStateSyncAppliers'

// Module-level search tracker prevents duplicate application for the same URL.
let lastAppliedSearch: string | null = null

/** Route pending navigation — set by applyUrlParamsSync, consumed by the hook */
let pendingRoute: string | null = null

function applyCurrentUrlParams(): ReturnType<typeof parseUrlParams> | undefined {
  const currentSearch = window.location.search
  if (lastAppliedSearch === currentSearch) return undefined

  const params = parseUrlParams()
  lastAppliedSearch = currentSearch

  // Skip if no URL params.
  if (Object.keys(params).length === 0) return undefined

  // Apply all params.
  applyLayoutParams(params)
  applyCreatorParams(params)
  applyDialogParams(params)
  applyBoParams(params)
  applyProfileParams(params)

  // Apply route navigation last, from the hook when React Router is mounted.
  if (params.r && useLayoutStore.getState().activeMode === 'fe') {
    pendingRoute = params.r
  } else {
    pendingRoute = null
  }

  return params
}

/**
 * Hook that syncs URL parameters to stores on initial mount.
 * Waits for all Zustand persist hydration to complete before applying params,
 * ensuring URL params override persisted localStorage state.
 */
export function useUrlStateSync() {
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    applyCurrentUrlParams()

    if (pendingRoute) {
      const route = pendingRoute
      pendingRoute = null
      void navigate(route, { replace: true })
    }
  }, [location.search, navigate])
}

/**
 * Non-hook version for use outside React components.
 * Can be called before React renders to apply params immediately.
 */
export function applyUrlParamsSync() {
  return applyCurrentUrlParams()
}

/**
 * Resets module-level URL sync state for tests.
 */
export function resetUrlStateSyncForTest() {
  lastAppliedSearch = null
  pendingRoute = null
}
