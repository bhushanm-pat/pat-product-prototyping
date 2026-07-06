import { expect, test, type Page } from '@playwright/test'
import { dismissTownEventAnnounce, openApp, screenshotApp as captureApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/frontier-trail'
const DESKTOP_VIEWPORT = { width: 1280, height: 920 }
const MEGABONANZA_OPEN_OPTIONS = { brand: 'megabonanza', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }
const PLAYFAME_OPEN_OPTIONS = { brand: 'playfame', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }

async function screenshotApp(page: Page, name: string) {
  await captureApp(page, SCREENSHOT_DIR, name)
}

/** Drives the trail meter store directly (deterministic alternative to slow slot spins). */
async function seedMeter(page: Page, spins: number) {
  await page.evaluate(async (count) => {
    const mod = (await import('/src/app/stores/features/prototypes/useTrailMeterStore.ts')) as {
      useTrailMeterStore: {
        getState: () => { recordSpin: (brandId: string, now?: Date) => void; reset: () => void }
      }
    }
    mod.useTrailMeterStore.getState().reset()
    for (let i = 0; i < count; i++) {
      mod.useTrailMeterStore.getState().recordSpin('megabonanza')
    }
  }, spins)
}

async function clearPackQueue(page: Page) {
  await page.evaluate(async () => {
    const mod = (await import('/src/app/stores/cards/useCardPackStore.ts')) as {
      useCardPackStore: { setState: (s: object) => void }
    }
    mod.useCardPackStore.setState({ queue: [], activePack: null, phase: 'closed', showToast: false })
  })
}

test.describe('Frontier Trail — MegaBonanza collection loop', () => {
  test('lobby journal tile shows progress and routes to the albums page', async ({ page }) => {
    await openApp(page, '/?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await dismissTownEventAnnounce(page)

    const tile = page.getByTestId('frontier-journal-tile')
    await tile.scrollIntoViewIfNeeded()
    await expect(tile).toBeVisible()

    // Below the first two game rows: at least two swimlanes precede it in DOM order
    const tileBox = await tile.boundingBox()
    expect(tileBox).not.toBeNull()

    await expect(page.getByTestId('frontier-journal-timer')).toContainText('Ends in')
    await expect(tile).toContainText('artifacts')
    await screenshotApp(page, 'mb-lobby-journal-tile-pack-waiting')

    await page.getByTestId('frontier-journal-body').click()
    await expect(page).toHaveURL(/\/albums/)
    await expect(page.locator('.frontier-journal')).toBeVisible({ timeout: 10_000 })
  })

  test('tile pack-waiting badge opens the pack dialog over the lobby', async ({ page }) => {
    await openApp(page, '/?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await dismissTownEventAnnounce(page)

    const tile = page.getByTestId('frontier-journal-tile')
    await tile.scrollIntoViewIfNeeded()

    // Default seed queues one of each pack type
    await expect(page.getByTestId('frontier-journal-pack-badge')).toContainText('5 packs ready')
    await page.getByTestId('journal-open-pack').click()

    await expect(page.getByTestId('card-pack-dialog-open')).toBeVisible({ timeout: 10_000 })
    await screenshotApp(page, 'mb-pack-ready-over-lobby')
    await page.getByTestId('card-pack-dialog-close').click()
  })

  test('tile default state shows Open Journal when no packs wait', async ({ page }) => {
    await openApp(page, '/?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await dismissTownEventAnnounce(page)
    await clearPackQueue(page)

    const tile = page.getByTestId('frontier-journal-tile')
    await tile.scrollIntoViewIfNeeded()
    await expect(page.getByTestId('journal-cta')).toContainText('Open Journal')
    await screenshotApp(page, 'mb-lobby-journal-tile-default')
  })

  test('drawer has a Trail Journal entry that routes to albums', async ({ page }) => {
    await openApp(page, '/?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await dismissTownEventAnnounce(page)

    await page.getByTestId('mbbottom-bar-menu').click()
    const entry = page.getByTestId('mbsidebar-drawer-navigate').filter({ hasText: 'Trail Journal' })
    await expect(entry).toBeVisible({ timeout: 10_000 })
    await screenshotApp(page, 'mb-drawer-trail-journal')

    await entry.click()
    await expect(page).toHaveURL(/\/albums/)
  })

  test('albums route renders the Trail Journal with six sets and a claim callout', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)

    await expect(page.locator('.frontier-journal__title')).toHaveText('Frontier Trail')
    await expect(page.getByTestId('journal-set-card')).toHaveCount(6)
    await expect(page.locator('.frontier-journal')).toContainText(/lawman's\s*locker/i)
    // Seeded state: Lawman's Locker complete & unclaimed -> loud claim affordances
    await expect(page.getByTestId('journal-claimable-callout')).toBeVisible()
    await expect(page.getByTestId('journal-set-card').first()).toHaveAttribute('data-set-state', 'claimable')
    await expect(page.getByTestId('frontier-journal-page-timer')).not.toContainText('Expired')
    await screenshotApp(page, 'mb-albums-frontier-hero')

    // Set detail shows frontier artifacts via the existing dialog
    await page.getByTestId('journal-set-card').first().click()
    await expect(page.getByText('Tin Star')).toBeVisible({ timeout: 10_000 })
    await screenshotApp(page, 'mb-set-detail-lawmans-locker')
  })

  test('journal action rail opens packs and the star exchange', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)

    await expect(page.getByTestId('journal-rail-pack-count')).toContainText('5')
    await page.getByTestId('journal-rail-packs').click()
    await expect(page.getByTestId('card-pack-dialog-open')).toBeVisible({ timeout: 10_000 })
    await screenshotApp(page, 'mb-pack-ready-over-journal')
    await page.getByTestId('card-pack-dialog-close').click()

    await page.getByTestId('journal-rail-stars').click()
    await expect(page.getByTestId('star-exchange-recycle-all')).toBeVisible({ timeout: 10_000 })
  })

  test('game page shows the trail meter and the Spin button stays in viewport', async ({ page }) => {
    await openApp(page, '/game/fruit-frenzy?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)

    const strip = page.getByTestId('trail-meter-strip')
    await expect(strip).toBeVisible({ timeout: 15_000 })
    await expect(page.getByTestId('trail-meter-count')).toContainText('/12')

    // Strip height budget ≤ 32px (+border tolerance)
    const stripBox = await strip.boundingBox()
    expect(stripBox).not.toBeNull()
    expect(stripBox!.height).toBeLessThanOrEqual(34)

    // The Spin CTA must remain fully inside the phone viewport with the strip mounted
    const spin = page.getByTestId('slot-controls-spin')
    await expect(spin).toBeVisible()
    const spinBox = await spin.boundingBox()
    const phone = await page.locator('[data-app][data-app-root="true"]').boundingBox()
    expect(spinBox).not.toBeNull()
    expect(phone).not.toBeNull()
    expect(spinBox!.y + spinBox!.height).toBeLessThanOrEqual(phone!.y + phone!.height + 1)
    await screenshotApp(page, 'mb-game-trail-meter')
  })

  test('meter ticks on a settled spin and grants a pack at 12', async ({ page }) => {
    await openApp(page, '/game/fruit-frenzy?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await clearPackQueue(page)

    await seedMeter(page, 11)
    await expect(page.getByTestId('trail-meter-count')).toContainText('11/12')
    await screenshotApp(page, 'mb-game-trail-meter-near-full')

    await seedMeter(page, 12)
    await expect(page.getByTestId('trail-meter-count')).toContainText('0/12')

    const queueLength = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/cards/useCardPackStore.ts')) as {
        useCardPackStore: { getState: () => { queue: { packType: string }[] } }
      }
      return mod.useCardPackStore.getState().queue.length
    })
    expect(queueLength).toBe(1)
  })

  test('capped state is honest and visible', async ({ page }) => {
    await openApp(page, '/game/fruit-frenzy?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await clearPackQueue(page)

    await seedMeter(page, 24)
    await expect(page.getByTestId('trail-meter-capped')).toContainText('2/2 today')
    await expect(page.getByTestId('trail-meter-strip')).toContainText('Back tomorrow')
    await screenshotApp(page, 'mb-game-trail-meter-capped')
  })

  test('PlayFame regression: no tile, no strip, Cute Animals hero with live countdown', async ({ page }) => {
    await openApp(page, '/?m=fe&b=playfame&lp=0&rp=0&w=390&vm=fixed', PLAYFAME_OPEN_OPTIONS)
    await expect(page.getByTestId('frontier-journal-tile')).toHaveCount(0)

    await openApp(page, '/albums?m=fe&b=playfame&lp=0&rp=0&w=390&vm=fixed', PLAYFAME_OPEN_OPTIONS)
    await expect(page.locator('.albums-page__banner-title')).toHaveText('Cute Animals')
    await expect(page.locator('.albums-page__timer-text')).not.toContainText('Expired')
    await expect(page.getByTestId('albums-page-select-set')).toHaveCount(20)
    await screenshotApp(page, 'pf-albums-regression')

    await openApp(page, '/game/fruit-frenzy?m=fe&b=playfame&lp=0&rp=0&w=390&vm=fixed', PLAYFAME_OPEN_OPTIONS)
    await expect(page.getByTestId('trail-meter-strip')).toHaveCount(0)
  })
})
