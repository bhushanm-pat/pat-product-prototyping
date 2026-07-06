import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

import type { BrandId } from '@/app/brands'
import {
  getGameCodeFromPathname,
  isPlayPaceSupportedBrand,
  type PlayPaceBrandState,
  type PlayPaceWalletSnapshot,
} from '@/app/data/prototypes/playPace'

type PlayPaceSessionsByBrand = Partial<Record<BrandId, PlayPaceBrandState>>

interface PlayPaceState {
  sessionsByBrand: PlayPaceSessionsByBrand
}

interface PlayPaceActions {
  recordRoute: (brandId: BrandId, pathname: string, nowMs?: number) => void
  syncWallet: (brandId: BrandId, wallet: PlayPaceWalletSnapshot, nowMs?: number) => void
  resetBrand: (brandId: BrandId, wallet?: PlayPaceWalletSnapshot, nowMs?: number) => void
  reset: () => void
}

type PlayPaceStore = PlayPaceState & PlayPaceActions

const initialState: PlayPaceState = {
  sessionsByBrand: {},
}

function createEmptySession(nowMs: number): PlayPaceBrandState {
  return {
    startedAt: nowMs,
    lastSeenAt: nowMs,
    lastPathname: null,
    routeCount: 0,
    gameCodes: [],
    walletBaseline: null,
    walletCurrent: null,
  }
}

function withRoute(session: PlayPaceBrandState, pathname: string, nowMs: number): PlayPaceBrandState {
  const gameCode = getGameCodeFromPathname(pathname)
  const routeChanged = session.lastPathname !== pathname
  const gameCodes =
    gameCode && !session.gameCodes.includes(gameCode) ? [...session.gameCodes, gameCode] : session.gameCodes

  return {
    ...session,
    lastSeenAt: nowMs,
    lastPathname: pathname,
    routeCount: routeChanged ? session.routeCount + 1 : session.routeCount,
    gameCodes,
  }
}

function withWallet(session: PlayPaceBrandState, wallet: PlayPaceWalletSnapshot, nowMs: number): PlayPaceBrandState {
  return {
    ...session,
    lastSeenAt: nowMs,
    walletBaseline: session.walletBaseline ?? wallet,
    walletCurrent: wallet,
  }
}

/** Current-visit facts for the Play Pace prototype. */
export const usePlayPaceStore = create<PlayPaceStore>((set) => ({
  ...initialState,

  recordRoute: (brandId, pathname, nowMs = Date.now()) => {
    if (!isPlayPaceSupportedBrand(brandId)) return

    set((state) => {
      const current = state.sessionsByBrand[brandId] ?? createEmptySession(nowMs)

      return {
        sessionsByBrand: {
          ...state.sessionsByBrand,
          [brandId]: withRoute(current, pathname, nowMs),
        },
      }
    })
  },

  syncWallet: (brandId, wallet, nowMs = Date.now()) => {
    if (!isPlayPaceSupportedBrand(brandId)) return

    set((state) => {
      const current = state.sessionsByBrand[brandId] ?? createEmptySession(nowMs)

      return {
        sessionsByBrand: {
          ...state.sessionsByBrand,
          [brandId]: withWallet(current, wallet, nowMs),
        },
      }
    })
  },

  resetBrand: (brandId, wallet, nowMs = Date.now()) => {
    if (!isPlayPaceSupportedBrand(brandId)) return

    const session = wallet ? withWallet(createEmptySession(nowMs), wallet, nowMs) : createEmptySession(nowMs)

    set((state) => ({
      sessionsByBrand: {
        ...state.sessionsByBrand,
        [brandId]: session,
      },
    }))
  },

  reset: () => {
    set(initialState)
  },
}))

/** Subscribes to current-visit Play Pace facts for one brand. */
export function usePlayPaceForBrand(brandId: BrandId) {
  return usePlayPaceStore((state) => state.sessionsByBrand[brandId] ?? null)
}

/** Subscribes to stable Play Pace action functions. */
export function usePlayPaceActions() {
  return usePlayPaceStore(
    useShallow((state) => ({
      recordRoute: state.recordRoute,
      syncWallet: state.syncWallet,
      resetBrand: state.resetBrand,
      reset: state.reset,
    })),
  )
}
