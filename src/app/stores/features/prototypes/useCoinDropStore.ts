/**
 * Coin Drop Store
 *
 * Durable record of mock CRM/admin reward grants and their claim state,
 * mirroring production manual rewards (docs/features/coin-drop.md):
 * - A grant creates a `ManualRewardReceiveEvent`-like record with an
 *   idempotency code and surfaces as a `coins_drop` inbox notification.
 * - Nothing is paid out until the player claims from the inbox; claiming
 *   credits the wallet exactly once (idempotent by code).
 * - Grants persist across reloads; the inbox store is session-only, so the
 *   store re-emits notifications idempotently after rehydrate.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import type { BrandId } from '@/app/brands/_types'
import {
  formatCoinDropAmounts,
  getCoinDropImage,
  isCoinDropSupported,
  type CoinDropPreset,
  type CoinDropSource,
} from '@/app/data/prototypes/coinDrop'
import { useInboxStore } from '@/app/stores/features/useInboxStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import type { CoinDropNotification } from '@/app/types/inbox'

/** One granted drop (production: ManualRewardReceiveEvent). */
export interface CoinDropGrant {
  /** Idempotency code — also the inbox notification id. */
  code: string
  brandId: BrandId
  gc: number
  sc: number
  source: CoinDropSource
  grantedAt: number
  /** Set once the player claims; claimed drops never pay again. */
  claimedAt: number | null
}

interface CoinDropState {
  grants: CoinDropGrant[]
  /** Code of the grant shown in the claim dialog; session-only, never persisted. */
  dialogCode: string | null
}

interface CoinDropActions {
  /** Grants a drop on a supported brand, surfaces the inbox notification, and pops the claim dialog. */
  grant: (brandId: BrandId, preset: CoinDropPreset) => void
  /** Claims a pending drop by code: credits the wallet exactly once. */
  claim: (code: string) => void
  /** Opens the claim dialog for a recorded grant (e.g. from its inbox notification). */
  openDialog: (code: string) => void
  /** Closes the claim dialog; an unclaimed drop stays claimable from the inbox. */
  dismissDialog: () => void
  reset: () => void
}

type CoinDropStore = CoinDropState & CoinDropActions

function buildNotification(grant: CoinDropGrant): CoinDropNotification {
  const amounts = formatCoinDropAmounts(grant.gc, grant.sc)
  return {
    id: grant.code,
    createdAt: new Date(grant.grantedAt).toISOString(),
    status: grant.claimedAt !== null ? 'read' : 'unread',
    type: 'coins_drop',
    data: {
      code: grant.code,
      brandId: grant.brandId,
      gcAmount: grant.gc,
      scAmount: grant.sc,
      claimed: grant.claimedAt !== null,
      title: grant.sc > 0 && grant.gc === 0 ? 'SC Drop' : 'Coins Drop',
      description:
        grant.claimedAt !== null
          ? `Claimed — ${amounts} added to your wallet.`
          : `A reward landed in your account: ${amounts}. Tap to claim.`,
      image: getCoinDropImage(grant.brandId),
    },
  }
}

/**
 * Upserts inbox notifications for every recorded grant (idempotent by code).
 * Safe to call repeatedly: existing read state is preserved for unclaimed
 * drops, and claimed drops are forced to their claimed presentation.
 */
export function syncCoinDropInbox(): void {
  const grants = useCoinDropStore.getState().grants
  if (grants.length === 0) return

  const inbox = useInboxStore.getState()
  const existingById = new Map(inbox.notifications.map((notification) => [notification.id, notification]))

  for (const grant of grants) {
    const next = buildNotification(grant)
    const existing = existingById.get(grant.code)

    if (!existing) {
      inbox.addNotification(next)
      continue
    }

    const keepReadState = grant.claimedAt === null && existing.status === 'read'
    const merged = keepReadState ? { ...next, status: 'read' as const } : next
    useInboxStore.setState((state) => ({
      notifications: state.notifications.map((notification) =>
        notification.id === grant.code ? merged : notification,
      ),
    }))
  }
}

let grantCounter = 0

/**
 * Provides the Coin Drop store for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useCoinDropStore = create<CoinDropStore>()(
  persist(
    (set, get) => ({
      grants: [],
      dialogCode: null,

      grant: (brandId, preset) => {
        if (!isCoinDropSupported(brandId)) return
        grantCounter += 1
        const grant: CoinDropGrant = {
          code: `coin-drop-${String(Date.now())}-${String(grantCounter)}`,
          brandId,
          gc: preset.gc,
          sc: preset.sc,
          source: preset.source,
          grantedAt: Date.now(),
          claimedAt: null,
        }
        // The drop lands like a production WS push: record it and pop the dialog.
        set((state) => ({ grants: [grant, ...state.grants], dialogCode: grant.code }))
        syncCoinDropInbox()
      },

      claim: (code) => {
        const grant = get().grants.find((entry) => entry.code === code)
        if (!grant || grant.claimedAt !== null) return

        const wallet = useWalletStore.getState()
        if (grant.gc > 0) wallet.addGC(grant.gc)
        if (grant.sc > 0) wallet.addSC(grant.sc)

        set((state) => ({
          grants: state.grants.map((entry) => (entry.code === code ? { ...entry, claimedAt: Date.now() } : entry)),
        }))
        syncCoinDropInbox()
      },

      openDialog: (code) => {
        if (!get().grants.some((entry) => entry.code === code)) return
        set({ dialogCode: code })
      },

      dismissDialog: () => {
        set({ dialogCode: null })
      },

      reset: () => {
        const codes = new Set(get().grants.map((entry) => entry.code))
        useInboxStore.setState((state) => ({
          notifications: state.notifications.filter((notification) => !codes.has(notification.id)),
        }))
        set({ grants: [], dialogCode: null })
      },
    }),
    {
      name: 'coin-drop-state',
      version: 1,
      partialize: (state) => ({ grants: state.grants }),
      onRehydrateStorage: () => () => {
        // Inbox state is session-only; restore notifications for persisted
        // grants once the store has rehydrated (next tick avoids touching
        // other stores mid-hydration).
        setTimeout(syncCoinDropInbox, 0)
      },
    },
  ),
)

/** Hook: grants for a brand, newest first. */
export function useCoinDropGrants(brandId: BrandId): CoinDropGrant[] {
  return useCoinDropStore(useShallow((state) => state.grants.filter((grant) => grant.brandId === brandId)))
}

/** Hook: the grant currently shown in the claim dialog, or `null` when closed. */
export function useCoinDropDialogGrant(): CoinDropGrant | null {
  return useCoinDropStore(
    useShallow((state) =>
      state.dialogCode === null ? null : (state.grants.find((grant) => grant.code === state.dialogCode) ?? null),
    ),
  )
}

/** Hook: stable action set. */
export function useCoinDropActions() {
  return useCoinDropStore(
    useShallow((state) => ({
      grant: state.grant,
      claim: state.claim,
      openDialog: state.openDialog,
      dismissDialog: state.dismissDialog,
      reset: state.reset,
    })),
  )
}
