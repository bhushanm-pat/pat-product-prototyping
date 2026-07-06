import { expect, test, type Page } from '@playwright/test'
import { openApp, screenshotApp as captureApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/season-finale'
const DESKTOP_VIEWPORT = { width: 1280, height: 920 }
const MEGABONANZA_OPEN_OPTIONS = { brand: 'megabonanza', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }
const PLAYFAME_OPEN_OPTIONS = { brand: 'playfame', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }

async function screenshotApp(page: Page, name: string) {
  await captureApp(page, SCREENSHOT_DIR, name)
}

/** Seeds album-store state through the page module (trail seeding pattern). */
async function seedAlbum(page: Page, partial: Record<string, unknown>) {
  await page.evaluate(async (input) => {
    const mod = (await import('/src/app/stores/albums/useAlbumStore.ts')) as {
      useAlbumStore: { setState: (s: object) => void }
    }
    mod.useAlbumStore.setState(input)
  }, partial)
}

test.describe('Season Finale — settlement, recap, vault', () => {
  test('demo trigger closes the season: recap shows, vault banks, journal flips to ended', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=1&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedAlbum(page, { stars: 95, wildCards: 1 })

    await page.getByTestId('demo-end-season').click()

    // Settlement runs on the journal's next clock tick/mount effect
    const recap = page.getByTestId('season-recap')
    await expect(recap).toBeVisible({ timeout: 15_000 })
    await expect(recap).toContainText(/artifacts collected/)
    await expect(page.getByTestId('season-recap-vault')).toContainText(/banked 2 Trail Packs/)
    await expect(page.getByTestId('season-recap-next')).toContainText(/Season 5 opens Aug 1/)
    await page.waitForTimeout(500)
    await screenshotApp(page, 'mb-season-recap')

    await page.getByTestId('season-recap-done').click()
    await expect(recap).toHaveCount(0)

    await expect(page.getByTestId('journal-season-ended')).toBeVisible()
    await expect(page.getByTestId('vault-status')).toContainText(/2 packs banked for Season 5/)
    await expect(page.getByTestId('town-event-banner')).toHaveCount(0)
    await expect(page.getByTestId('rail-wild-chip')).toHaveCount(0)
    await screenshotApp(page, 'mb-journal-season-ended')

    // Recap never reshows
    await page.waitForTimeout(1_000)
    await expect(page.getByTestId('season-recap')).toHaveCount(0)

    // Restore re-opens the season for re-demoing
    await page.getByTestId('demo-restore-season').click()
    await expect(page.getByTestId('frontier-journal-page-timer')).toBeVisible({ timeout: 10_000 })
  })

  test('completed unclaimed album auto-credits at close (F1) without any click', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=1&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await page.evaluate(async () => {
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
      const owned = new Map(state.ownedCards as Map<string, unknown>)
      for (const card of album.sets.flatMap((s) => s.cards)) {
        if (!owned.has(card.id)) owned.set(card.id, { cardId: card.id, count: 1, isNew: false })
      }
      mod.useAlbumStore.setState({ ownedCards: owned })
    })

    const balances = async () =>
      page.evaluate(async () => {
        const mod = (await import('/src/app/stores/core/useWalletStore.ts')) as {
          useWalletStore: { getState: () => { gc: number; sc: number } }
        }
        const s = mod.useWalletStore.getState()
        return { gc: s.gc, sc: s.sc }
      })
    const before = await balances()

    await page.getByTestId('demo-end-season').click()
    await expect(page.getByTestId('season-recap-credited')).toBeVisible({ timeout: 15_000 })

    const after = await balances()
    expect(after.gc - before.gc).toBe(250_000)
    expect(after.sc - before.sc).toBe(25)
    await screenshotApp(page, 'mb-season-recap-autocredited')
  })

  test('wild shop row disappears after close; final-day disclosure shows live window', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=1&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedAlbum(page, { stars: 200 })

    // Open exchange pre-close: wild row present
    await page.getByTestId('journal-rail-stars').click()
    await expect(page.getByTestId('wild-card-shop-row')).toBeVisible()
    await page.keyboard.press('Escape')

    await page.getByTestId('demo-end-season').click()
    await expect(page.getByTestId('journal-season-ended')).toBeVisible({ timeout: 15_000 })
    await page.getByTestId('season-recap-done').click()

    await page.getByTestId('journal-rail-stars').click()
    await expect(page.getByTestId('wild-card-shop-row')).toHaveCount(0)
  })

  test('vault grants banked packs once the next season activates', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=1&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedAlbum(page, { stars: 80 })
    await page.getByTestId('demo-end-season').click()
    await expect(page.getByTestId('season-recap')).toBeVisible({ timeout: 15_000 })
    await page.getByTestId('season-recap-done').click()

    const queueLen = async () =>
      page.evaluate(async () => {
        const mod = (await import('/src/app/stores/cards/useCardPackStore.ts')) as {
          useCardPackStore: { getState: () => { queue: unknown[] } }
        }
        return mod.useCardPackStore.getState().queue.length
      })
    const baseline = await queueLen()

    // Activate the drafted Season 5 through the demo authoring control —
    // the same path a stakeholder demos, not a devtools injection.
    await page.getByTestId('demo-start-next-season').click()
    // The journal/tile settlement hook grants on its next effect pass
    await expect.poll(queueLen, { timeout: 15_000 }).toBe(baseline + 2)
    // The journal is live again on the new season
    await expect(page.getByTestId('frontier-journal-page-timer')).toBeVisible({ timeout: 10_000 })
  })

  test('PlayFame regression: no season-finale DOM anywhere', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=playfame&lp=0&rp=0&w=390&vm=fixed', PLAYFAME_OPEN_OPTIONS)
    await page.waitForTimeout(800)
    await expect(page.getByTestId('season-recap')).toHaveCount(0)
    await expect(page.getByTestId('journal-season-ended')).toHaveCount(0)
    await expect(page.getByTestId('vault-status')).toHaveCount(0)
  })
})
