import { expect, test, type Page } from '@playwright/test'
import { openApp, screenshotApp as captureApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/town-events-discovery'
const DESKTOP_VIEWPORT = { width: 1280, height: 920 }
const MEGABONANZA_OPEN_OPTIONS = { brand: 'megabonanza', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }
const PLAYFAME_OPEN_OPTIONS = { brand: 'playfame', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }

async function screenshotApp(page: Page, name: string) {
  await captureApp(page, SCREENSHOT_DIR, name)
}

/** Replaces the promo schedule with windows relative to real now (deterministic regardless of date). */
async function seedPromos(
  page: Page,
  promos: { code: string; type: string; name: string; param: number; setCode?: string; startH: number; endH: number }[],
) {
  await page.evaluate(async (input) => {
    const mod = (await import('/src/app/stores/features/prototypes/usePromoScheduleStore.ts')) as {
      usePromoScheduleStore: { getState: () => { setPromos: (promos: unknown[]) => void } }
    }
    const nowMs = Date.now()
    mod.usePromoScheduleStore.getState().setPromos(
      input.map((p) => ({
        code: p.code,
        type: p.type,
        name: p.name,
        albumCode: 'frontier-trail-s4',
        setCode: p.setCode,
        param: p.param,
        startsAt: new Date(nowMs + p.startH * 3_600_000).toISOString(),
        endsAt: new Date(nowMs + p.endH * 3_600_000).toISOString(),
        draft: false,
        owner: 'e2e',
        modified_at: new Date(nowMs).toISOString(),
      })),
    )
  }, promos)
}

const LIVE_BOOM = { code: 'e2e-boom', type: 'pack-boom', name: 'Pack Boom', param: 1, startH: -2, endH: 6 }
const LIVE_STARS = { code: 'e2e-stars', type: 'double-stars', name: 'Double Stars', param: 2, startH: -1, endH: 48 }
const NEXT_METER = { code: 'e2e-meter', type: 'bonus-meter', name: 'Fast Trail Day', param: 2, startH: 24, endH: 48 }

test.describe('Town Events discovery — announce popup', () => {
  test('lobby entry announces the live event once; CTA routes to the Journal', async ({ page }) => {
    await openApp(page, '/?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [LIVE_BOOM, LIVE_STARS])

    const announce = page.getByTestId('town-event-announce')
    await expect(announce).toBeVisible({ timeout: 10_000 })
    await expect(announce).toContainText('Pack Boom')
    await expect(page.getByTestId('town-event-announce-countdown')).toContainText(/Ends in/)
    await expect(announce).toContainText(/Also on: Double Stars/)
    // Let the modal entrance animation settle so the capture is full-opacity
    await page.waitForTimeout(500)
    await screenshotApp(page, 'mb-lobby-announce-popup')

    await page.getByTestId('town-event-announce-cta').click()
    await expect(page.getByTestId('frontier-journal-page-timer')).toBeVisible({ timeout: 10_000 })

    // Returning to the lobby in-session must not re-announce the same codes
    await page.goBack()
    await page.waitForSelector('[data-app][data-brand="megabonanza"]')
    await page.waitForTimeout(1_500)
    await expect(page.getByTestId('town-event-announce')).toHaveCount(0)
  })

  test('Later dismisses for the session without navigating', async ({ page }) => {
    await openApp(page, '/?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [LIVE_BOOM])

    const announce = page.getByTestId('town-event-announce')
    await expect(announce).toBeVisible({ timeout: 10_000 })
    await page.getByTestId('town-event-announce-later').click()
    await expect(announce).toHaveCount(0)
    await page.waitForTimeout(1_200)
    await expect(page.getByTestId('town-event-announce')).toHaveCount(0)
    // Still on the lobby
    await expect(page.getByTestId('town-event-hero-slide')).toBeVisible()
  })
})

test.describe('Town Events discovery — lobby hero slide', () => {
  test('a live event takes the first carousel slide and routes to the Journal', async ({ page }) => {
    await openApp(page, '/?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [LIVE_BOOM])
    await page.getByTestId('town-event-announce-later').click({ timeout: 10_000 })

    const slide = page.getByTestId('town-event-hero-slide')
    await expect(slide).toBeVisible()
    await expect(slide).toContainText('Pack Boom')
    await expect(slide).toContainText(/Ends in/)
    await screenshotApp(page, 'mb-lobby-hero-slide')

    await slide.click()
    await expect(page.getByTestId('frontier-journal-page-timer')).toBeVisible({ timeout: 10_000 })
  })

  test('no live event means no event slide', async ({ page }) => {
    await openApp(page, '/?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [NEXT_METER])
    await page.waitForTimeout(1_200)
    await expect(page.getByTestId('town-event-hero-slide')).toHaveCount(0)
    await expect(page.getByTestId('town-event-announce')).toHaveCount(0)
  })
})

test.describe('Town Events discovery — promotions page', () => {
  test('lists live and upcoming windows and routes to the Journal', async ({ page }) => {
    await openApp(page, '/promotions?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [LIVE_BOOM, LIVE_STARS, NEXT_METER])

    const section = page.getByTestId('town-promos-section')
    await section.scrollIntoViewIfNeeded()
    await expect(section).toBeVisible()

    const rows = page.getByTestId('town-promos-row')
    await expect(rows).toHaveCount(3)
    await expect(rows.first()).toHaveAttribute('data-live', 'true')
    await expect(rows.first()).toContainText(/Live · ends in/)
    await expect(rows.last()).toHaveAttribute('data-live', 'false')
    await expect(rows.last()).toContainText(/Starts/)
    await screenshotApp(page, 'mb-promotions-town-events')

    await rows.first().click()
    await expect(page.getByTestId('frontier-journal-page-timer')).toBeVisible({ timeout: 10_000 })
  })

  test('renders nothing with an empty schedule', async ({ page }) => {
    await openApp(page, '/promotions?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [])
    await page.waitForTimeout(400)
    await expect(page.getByTestId('town-promos-section')).toHaveCount(0)
  })
})

test.describe('Town Events discovery — demo-ui triggers', () => {
  test('harness controls start and end events live against the journal', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=1&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)

    // Kill whatever the seed schedule has live — all journal event UI vanishes
    await page.getByTestId('town-event-end-all').click()
    await expect(page.getByTestId('town-event-banner')).toHaveCount(0)
    await expect(page.getByTestId('town-event-status-pack-boom')).toHaveText('Off')

    // One click brings a two-hour window live; the journal banner reacts
    await page.getByTestId('town-event-start-spotlight-set').click()
    await expect(page.getByTestId('town-event-status-spotlight-set')).toHaveText('Live')
    await expect(page.getByTestId('town-event-banner')).toBeVisible()
    await expect(page.getByTestId('town-event-banner')).toContainText('Gold Rush Spotlight')
    await page.screenshot({ path: `${SCREENSHOT_DIR}/demo-ui-town-event-triggers.png`, fullPage: false })

    // Restore puts the June seed back
    await page.getByTestId('town-event-restore-seed').click()
    await expect(page.getByTestId('town-event-status-spotlight-set')).not.toHaveText('Live')
  })
})

test.describe('Town Events discovery — PlayFame regression', () => {
  test('PF lobby and promotions render zero town-event DOM', async ({ page }) => {
    await openApp(page, '/home?m=fe&b=playfame&lp=0&rp=0&w=390&vm=fixed', PLAYFAME_OPEN_OPTIONS)
    await page.waitForTimeout(1_200)
    await expect(page.getByTestId('town-event-announce')).toHaveCount(0)
    await expect(page.getByTestId('town-event-hero-slide')).toHaveCount(0)

    await openApp(page, '/promotions?m=fe&b=playfame&lp=0&rp=0&w=390&vm=fixed', PLAYFAME_OPEN_OPTIONS)
    await expect(page.getByTestId('town-promos-section')).toHaveCount(0)
  })
})
