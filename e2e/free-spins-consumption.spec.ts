import { expect, test } from '@playwright/test'
import { waitForApp } from './helpers'

/**
 * Regression: activated Free Spins must actually cover wagers in play.
 * (Pre-existing gap: the store's consumeSpin had no caller — granted spins
 * were never consumable; the offer dialog promised something play ignored.)
 */
test('an activated free spin covers the wager instead of the SC balance', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  // The store is in-memory (no persist) — the real app reaches games via SPA
  // navigation, so activate AFTER landing on the game page.
  const probeCode = await (async () => {
    await page.goto('/home?b=playfame', { waitUntil: 'domcontentloaded' })
    await waitForApp(page, 'playfame', { timeout: 15_000 })
    return page.evaluate(async () => {
      const mod = (await import('/src/app/stores/offers/useFreeSpinsStore.ts')) as {
        useFreeSpinsStore: { getState: () => { currentOffer: { games: Array<{ code: string }> } | null } }
      }
      return mod.useFreeSpinsStore.getState().currentOffer?.games[0]?.code ?? null
    })
  })()
  expect(probeCode).not.toBeNull()

  await page.goto(`/game/${String(probeCode)}?b=playfame`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-testid="slot-controls-spin"]', { timeout: 15_000 })

  await page.evaluate(async () => {
    const mod = (await import('/src/app/stores/offers/useFreeSpinsStore.ts')) as {
      useFreeSpinsStore: {
        getState: () => {
          currentOffer: { games: Array<{ code: string }> } | null
          activateOffer: (code: string) => void
        }
      }
    }
    const state = mod.useFreeSpinsStore.getState()
    const code = state.currentOffer?.games[0]?.code
    if (code !== undefined) state.activateOffer(code)
  })

  const before = await page.evaluate(async () => {
    const mod = (await import('/src/app/stores/core/useWalletStore.ts')) as {
      useWalletStore: { getState: () => { sc: number } }
    }
    return mod.useWalletStore.getState().sc
  })

  await page.getByTestId('slot-controls-spin').click()
  await expect(page.getByTestId('slot-controls-spin')).toHaveText('Spin', { timeout: 15_000 })

  const after = await page.evaluate(async () => {
    const wallet = (await import('/src/app/stores/core/useWalletStore.ts')) as {
      useWalletStore: { getState: () => { sc: number } }
    }
    const spins = (await import('/src/app/stores/offers/useFreeSpinsStore.ts')) as {
      useFreeSpinsStore: { getState: () => { activatedSpins: Map<string, number> } }
    }
    return {
      sc: wallet.useWalletStore.getState().sc,
      remaining: Array.from(spins.useFreeSpinsStore.getState().activatedSpins.values())[0] ?? 0,
    }
  })

  // SC may only have gone UP (a win) — the wager itself was covered.
  expect(after.sc).toBeGreaterThanOrEqual(before)
  expect(after.remaining).toBe(9) // 10-spin mock offer, one consumed
})
