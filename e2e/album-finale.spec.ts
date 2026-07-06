import { expect, test, type Page } from '@playwright/test'
import { openApp, screenshotApp as captureApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/album-finale'
const DESKTOP_VIEWPORT = { width: 1280, height: 920 }
const MEGABONANZA_ALBUM_ROUTE = '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed'
const PLAYFAME_ALBUM_ROUTE = '/albums?m=fe&b=playfame&lp=0&rp=0&w=390&vm=fixed'
const MEGABONANZA_OPEN_OPTIONS = { brand: 'megabonanza', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }
const PLAYFAME_OPEN_OPTIONS = { brand: 'playfame', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }

async function screenshotApp(page: Page, name: string) {
  await captureApp(page, SCREENSHOT_DIR, name)
}

/** Marks every card of the MB frontier album owned (optionally leaving N missing). */
async function seedAlbumOwnership(page: Page, leaveMissing: number) {
  await page.evaluate(async (missing) => {
    const mod = (await import('/src/app/stores/albums/useAlbumStore.ts')) as {
      selectActiveAlbumForBrand: (
        albums: { id: string; sets: { cards: { id: string }[] }[] }[],
        brand: string,
      ) => { id: string; sets: { cards: { id: string }[] }[] } | undefined
      useAlbumStore: {
        getState: () => { albums: never[]; ownedCards: Map<string, unknown> }
        setState: (s: object) => void
      }
    }
    const state = mod.useAlbumStore.getState()
    const album = mod.selectActiveAlbumForBrand(state.albums, 'megabonanza')
    if (!album) throw new Error('no MB album')
    const allCards = album.sets.flatMap((set) => set.cards)
    const newOwned = new Map(state.ownedCards as Map<string, unknown>)
    for (const card of allCards.slice(0, allCards.length - missing)) {
      if (!newOwned.has(card.id)) {
        newOwned.set(card.id, { cardId: card.id, count: 1, isNew: false })
      }
    }
    // Ensure the trailing `missing` cards are absent even if seeded
    for (const card of allCards.slice(allCards.length - missing)) {
      newOwned.delete(card.id)
    }
    mod.useAlbumStore.setState({ ownedCards: newOwned })
  }, leaveMissing)
}

test.describe('Album Finale — completion claim and ceremony', () => {
  test('completing the album turns the hero into a claim panel; claim pays and settles', async ({ page }) => {
    await openApp(page, MEGABONANZA_ALBUM_ROUTE, MEGABONANZA_OPEN_OPTIONS)
    await seedAlbumOwnership(page, 0)

    const panel = page.getByTestId('album-claim-panel')
    await expect(panel).toBeVisible()
    await expect(panel).toContainText(/54 artifacts collected/i)
    await screenshotApp(page, 'mb-journal-album-claimable')

    const balances = async () =>
      page.evaluate(async () => {
        const mod = (await import('/src/app/stores/core/useWalletStore.ts')) as {
          useWalletStore: { getState: () => { gc: number; sc: number } }
        }
        const s = mod.useWalletStore.getState()
        return { gc: s.gc, sc: s.sc }
      })
    const before = await balances()

    await page.getByTestId('album-claim-button').click()
    await expect(page.getByTestId('album-finale-ceremony')).toBeVisible()
    // The ceremony settles itself in ~2.4s — capture the live frame directly
    // (the stabilizing helper would outlast it)
    await page.waitForTimeout(700)
    await page.screenshot({ path: `${SCREENSHOT_DIR}/mb-journal-album-ceremony.png`, fullPage: false })

    const after = await balances()
    expect(after.gc - before.gc).toBe(250_000)
    expect(after.sc - before.sc).toBe(25)

    await expect(page.getByTestId('album-claimed-ribbon')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByTestId('album-claim-panel')).toHaveCount(0)
    await screenshotApp(page, 'mb-journal-album-claimed')
  })

  test('the wild card can finish the album straight into the claim panel (C7 arc)', async ({ page }) => {
    await openApp(page, MEGABONANZA_ALBUM_ROUTE, MEGABONANZA_OPEN_OPTIONS)
    await seedAlbumOwnership(page, 1)
    await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/albums/useAlbumStore.ts')) as {
        useAlbumStore: { setState: (s: object) => void }
      }
      mod.useAlbumStore.setState({ wildCards: 1 })
    })

    // No claim panel yet — one card missing
    await expect(page.getByTestId('album-claim-panel')).toHaveCount(0)

    // The missing card is in the last set — open it via its wild badge
    await page.getByTestId('set-detail-wild-hint').isHidden() // journal level: no hint; it lives in set detail
    const wallCards = page.locator('[data-testid="journal-set-card"]')
    await wallCards.last().click()
    const missingCell = page
      .locator('[data-testid="album-card-cell-click"]')
      .filter({ has: page.getByTestId('wild-cell-badge') })
    await missingCell.first().click()
    await page.getByTestId('wild-use-button').click()
    await page.getByTestId('wild-redeem-do').click()

    // Close the set detail — the journal hero is now claimable
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('album-claim-panel')).toBeVisible({ timeout: 10_000 })
    await screenshotApp(page, 'mb-journal-wild-finishes-album')
  })

  test('PlayFame regression: baseline albums page renders no claim surfaces', async ({ page }) => {
    await openApp(page, PLAYFAME_ALBUM_ROUTE, PLAYFAME_OPEN_OPTIONS)
    await expect(page.locator('.albums-page')).toBeVisible()
    await expect(page.getByTestId('album-claim-panel')).toHaveCount(0)
    await expect(page.getByTestId('album-claimed-ribbon')).toHaveCount(0)
  })
})
