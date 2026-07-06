import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { COIN_DROP_PRESETS } from '@/app/data/prototypes/coinDrop'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useInboxStore } from '@/app/stores/features/useInboxStore'
import { syncCoinDropInbox, useCoinDropStore } from '@/app/stores/features/prototypes/useCoinDropStore'

const T0 = new Date('2026-06-01T10:00:00Z').getTime()
const [GC_PRESET, COMBO_PRESET] = COIN_DROP_PRESETS
if (!GC_PRESET || !COMBO_PRESET) throw new Error('expected at least two coin drop presets')

function grants() {
  return useCoinDropStore.getState().grants
}

function firstGrant() {
  const grant = useCoinDropStore.getState().grants[0]
  if (!grant) throw new Error('expected a recorded grant')
  return grant
}

function inboxNotifications() {
  return useInboxStore.getState().notifications
}

describe('useCoinDropStore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(T0)
    useCoinDropStore.getState().reset()
    useInboxStore.getState().reset()
    useWalletStore.getState().reset()
  })

  afterEach(() => {
    useCoinDropStore.getState().reset()
    useInboxStore.getState().reset()
    useWalletStore.getState().reset()
    vi.useRealTimers()
  })

  it('grant records a pending drop and surfaces an unread inbox notification', () => {
    useCoinDropStore.getState().grant('jackpota', GC_PRESET)

    expect(grants()).toHaveLength(1)
    expect(firstGrant().claimedAt).toBeNull()

    const notification = inboxNotifications().find((n) => n.type === 'coins_drop')
    if (notification?.type !== 'coins_drop') throw new Error('expected a coins_drop inbox notification')
    expect(notification.status).toBe('unread')
    expect(notification.data.claimed).toBe(false)
    expect(notification.data.gcAmount).toBe(GC_PRESET.gc)
  })

  it('never grants on playfame', () => {
    useCoinDropStore.getState().grant('playfame', GC_PRESET)
    expect(grants()).toHaveLength(0)
    expect(inboxNotifications()).toHaveLength(0)
  })

  it('claim credits GC and SC exactly once and flips the notification to claimed', () => {
    const gcBefore = useWalletStore.getState().gc
    const scBefore = useWalletStore.getState().sc

    useCoinDropStore.getState().grant('megabonanza', COMBO_PRESET)
    const code = firstGrant().code

    useCoinDropStore.getState().claim(code)
    expect(useWalletStore.getState().gc).toBe(gcBefore + COMBO_PRESET.gc)
    expect(useWalletStore.getState().sc).toBe(scBefore + COMBO_PRESET.sc)
    expect(firstGrant().claimedAt).toBe(T0)

    // Second claim is a no-op (idempotent by code).
    useCoinDropStore.getState().claim(code)
    expect(useWalletStore.getState().gc).toBe(gcBefore + COMBO_PRESET.gc)
    expect(useWalletStore.getState().sc).toBe(scBefore + COMBO_PRESET.sc)

    const notification = inboxNotifications().find((n) => n.id === code)
    expect(notification?.status).toBe('read')
    if (notification?.type === 'coins_drop') {
      expect(notification.data.claimed).toBe(true)
      expect(notification.data.description).toContain('Claimed')
    }
  })

  it('syncCoinDropInbox re-emits notifications for persisted grants (idempotent)', () => {
    useCoinDropStore.getState().grant('spindoo', GC_PRESET)
    const code = firstGrant().code

    // Simulate a session reload: inbox is wiped, grants survive.
    useInboxStore.getState().reset()
    expect(inboxNotifications()).toHaveLength(0)

    syncCoinDropInbox()
    expect(inboxNotifications().map((n) => n.id)).toEqual([code])

    // Re-running must not duplicate.
    syncCoinDropInbox()
    expect(inboxNotifications()).toHaveLength(1)
  })

  it('sync preserves manual read state for unclaimed drops', () => {
    useCoinDropStore.getState().grant('ace', GC_PRESET)
    const code = firstGrant().code

    useInboxStore.getState().updateNotificationStatus(code, 'read')
    syncCoinDropInbox()

    const notification = inboxNotifications().find((n) => n.id === code)
    expect(notification?.status).toBe('read')
    if (notification?.type === 'coins_drop') {
      expect(notification.data.claimed).toBe(false)
    }
  })

  it('coins_drop notifications survive syncFromRegistries', () => {
    useCoinDropStore.getState().grant('jackpota', GC_PRESET)
    const code = firstGrant().code

    useInboxStore.getState().syncFromRegistries()
    expect(inboxNotifications().some((n) => n.id === code)).toBe(true)
  })

  it('grant pops the claim dialog for the new drop', () => {
    useCoinDropStore.getState().grant('jackpota', GC_PRESET)
    expect(useCoinDropStore.getState().dialogCode).toBe(firstGrant().code)
  })

  it('dismissDialog closes the dialog without claiming', () => {
    useCoinDropStore.getState().grant('jackpota', GC_PRESET)
    useCoinDropStore.getState().dismissDialog()

    expect(useCoinDropStore.getState().dialogCode).toBeNull()
    expect(firstGrant().claimedAt).toBeNull()
  })

  it('openDialog reopens a recorded grant and ignores unknown codes', () => {
    useCoinDropStore.getState().grant('jackpota', GC_PRESET)
    const code = firstGrant().code
    useCoinDropStore.getState().dismissDialog()

    useCoinDropStore.getState().openDialog('not-a-grant')
    expect(useCoinDropStore.getState().dialogCode).toBeNull()

    useCoinDropStore.getState().openDialog(code)
    expect(useCoinDropStore.getState().dialogCode).toBe(code)
  })

  it('claim keeps the dialog open so the success state can render', () => {
    useCoinDropStore.getState().grant('jackpota', COMBO_PRESET)
    const code = firstGrant().code

    useCoinDropStore.getState().claim(code)
    expect(useCoinDropStore.getState().dialogCode).toBe(code)
    expect(firstGrant().claimedAt).toBe(T0)
  })

  it('reset clears grants and removes their inbox notifications', () => {
    useCoinDropStore.getState().grant('jackpota', GC_PRESET)
    useCoinDropStore.getState().grant('jackpota', COMBO_PRESET)
    expect(inboxNotifications()).toHaveLength(2)

    useCoinDropStore.getState().reset()
    expect(grants()).toHaveLength(0)
    expect(inboxNotifications()).toHaveLength(0)
  })
})
