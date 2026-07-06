import { expect, test, type Page } from '@playwright/test'
import { dismissTownEventAnnounce, openApp, screenshotApp as captureApp } from './helpers'

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? 'screenshots/town-events'
const DESKTOP_VIEWPORT = { width: 1280, height: 920 }
const MEGABONANZA_OPEN_OPTIONS = { brand: 'megabonanza', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }
const PLAYFAME_OPEN_OPTIONS = { brand: 'playfame', viewport: DESKTOP_VIEWPORT, timeout: 20_000 }
const PROMO_FIXTURE_LIVE_AT = new Date('2026-06-10T12:00:00Z')

async function openBackoffice(page: Page) {
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.goto('/?m=bo', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Gaming Features' }).click()
}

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
const NEXT_SPOTLIGHT = {
  code: 'e2e-spot',
  type: 'spotlight-set',
  name: 'Gold Rush Spotlight',
  param: 2,
  setCode: 'gold-rush',
  startH: 24,
  endH: 48,
}
const LIVE_METER = { code: 'e2e-meter', type: 'bonus-meter', name: 'Fast Trail Day', param: 2, startH: -1, endH: 6 }

test.describe('Town Events — MegaBonanza album promo windows', () => {
  test('journal shows the priority banner, countdown, and combined events line', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [LIVE_BOOM, LIVE_STARS, NEXT_SPOTLIGHT])

    const banner = page.getByTestId('town-event-banner')
    await expect(banner).toBeVisible()
    // Boom outranks double-stars for the banner slot
    await expect(banner).toContainText(/pack boom/i)
    await expect(banner).toContainText(/\+1 card/i)
    await expect(page.getByTestId('town-event-countdown')).toContainText(/ends in/i)

    const line = page.getByTestId('town-event-line')
    await expect(line).toContainText(/double stars/i)
    await expect(line).toContainText(/spotlight starts/i)

    await screenshotApp(page, 'mb-journal-town-events-banner')
  })

  test('a live spotlight tags its set card on the wall', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    // Saloon Nights has no progress tag in the seed (2/9 started) — progress
    // tags (CLAIM!/1 AWAY) outrank the spotlight tag by design.
    await seedPromos(page, [{ ...NEXT_SPOTLIGHT, setCode: 'saloon-nights', startH: -1, endH: 24 }])

    const tag = page.getByTestId('journal-set-spotlight-tag')
    await expect(tag).toBeVisible()
    await expect(tag).toContainText(/spotlight/i)
    const taggedCard = page
      .locator('[data-testid="journal-set-card"]')
      .filter({ has: page.getByTestId('journal-set-spotlight-tag') })
    await expect(taggedCard).toContainText(/saloon\s*nights/i)
    await screenshotApp(page, 'mb-journal-spotlight-tag')
  })

  test('journal is byte-identical to baseline when nothing is scheduled', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [])

    await expect(page.locator('.frontier-journal')).toBeVisible()
    await expect(page.getByTestId('town-event-banner')).toHaveCount(0)
    await expect(page.getByTestId('town-event-line')).toHaveCount(0)
  })

  test('lobby tile shows the live event chip', async ({ page }) => {
    await openApp(page, '/?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await dismissTownEventAnnounce(page)
    await seedPromos(page, [LIVE_BOOM])

    const chip = page.getByTestId('journal-tile-event-chip')
    await chip.scrollIntoViewIfNeeded()
    await expect(chip).toContainText(/pack boom live/i)
    await screenshotApp(page, 'mb-lobby-tile-event-chip')
  })

  test('pack opened during a boom deals one extra card with the event chip', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [LIVE_BOOM])

    await page.getByTestId('journal-rail-packs').click()
    // Ready screen advertises the boosted count from one source
    await expect(page.locator('.card-pack-dialog__pack-subtitle')).toContainText(/\(\+1 event\)/i)
    await screenshotApp(page, 'mb-pack-ready-boom')

    await page.getByTestId('card-pack-dialog-open').click()
    await expect(page.getByTestId('pack-boom-extra-card')).toBeVisible()
    await screenshotApp(page, 'mb-pack-open-boom-chip')

    const active = await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/cards/useCardPackStore.ts')) as {
        useCardPackStore: {
          getState: () => { activePack: { cardCount: number; bonusCards?: number } | null }
        }
      }
      return mod.useCardPackStore.getState().activePack
    })
    expect(active?.bonusCards).toBe(1)
  })

  test('journal rail advertises the boom at the open affordance', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [LIVE_BOOM])
    await expect(page.getByTestId('journal-rail-packs')).toContainText(/open now: \+1/i)
  })

  test('star exchange shows the double-stars chip and doubled preview', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [LIVE_STARS])

    await page.getByTestId('journal-rail-stars').click()
    await expect(page.getByTestId('star-exchange-event-chip')).toContainText(/double stars/i)
    await screenshotApp(page, 'mb-star-exchange-double-stars')

    // Recycle preview totals come from the same promo-aware helper as the credit
    const summary = await page.evaluate(async () => {
      const albumsMod = (await import('/src/app/stores/albums/useAlbumStore.ts')) as {
        selectActiveAlbumForBrand: (albums: unknown[], brand: string) => { id: string } | undefined
        useAlbumStore: { getState: () => { albums: unknown[] } }
      }
      const starsMod = (await import('/src/app/stores/albums/starConstants.ts')) as {
        STAR_VALUES: Record<number, number>
        getEffectiveStarValue: (rarity: number, albumId: string | undefined) => number
      }
      const album = albumsMod.selectActiveAlbumForBrand(albumsMod.useAlbumStore.getState().albums, 'megabonanza')
      return { base: starsMod.STAR_VALUES[3], effective: starsMod.getEffectiveStarValue(3, album?.id) }
    })
    expect(summary.effective).toBe(summary.base * 2)
  })

  test('trail meter strip shows the event target during a live bonus-meter window', async ({ page }) => {
    await openApp(page, '/game/fruit-frenzy?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [LIVE_METER])

    const strip = page.getByTestId('trail-meter-strip')
    await expect(strip).toBeVisible()
    await expect(strip).toContainText(/event: 10 spins/i)
    await expect(page.getByTestId('trail-meter-count')).toContainText('/10')
    await screenshotApp(page, 'mb-strip-bonus-meter')
  })

  test('capped caption beats the event caption', async ({ page }) => {
    await openApp(page, '/game/fruit-frenzy?m=fe&b=megabonanza&lp=0&rp=0&w=390&vm=fixed', MEGABONANZA_OPEN_OPTIONS)
    await seedPromos(page, [LIVE_METER])
    await page.evaluate(async () => {
      const mod = (await import('/src/app/stores/features/prototypes/useTrailMeterStore.ts')) as {
        useTrailMeterStore: {
          getState: () => { recordSpin: (brandId: string) => void; reset: () => void }
        }
      }
      mod.useTrailMeterStore.getState().reset()
      // 2 grants at the event target of 10 spins = 20 settled spins
      for (let i = 0; i < 20; i++) mod.useTrailMeterStore.getState().recordSpin('megabonanza')
    })

    const strip = page.getByTestId('trail-meter-strip')
    await expect(strip).toContainText(/back tomorrow/i)
    await expect(strip).not.toContainText(/event: 10 spins/i)
  })

  test('backoffice promos view lists the seeded windows with derived status chips', async ({ page }) => {
    await openBackoffice(page)
    await page.getByRole('button', { name: 'Collectibles' }).click()
    await page.getByRole('button', { name: 'Promos' }).click()

    await expect(page.getByTestId('album-promos-list')).toBeVisible()
    await expect(page.getByTestId('album-promo-status-boom-jun-w2')).toBeVisible()
    await expect(page.getByTestId('album-promo-status-spotlight-goldrush-jun')).toBeVisible()
    // BO renders full-bleed (no phone frame) — plain page screenshot
    await page.screenshot({ path: `${SCREENSHOT_DIR}/bo-promos-list.png` })
  })

  test('backoffice promo editor validates and locks a live window', async ({ page }) => {
    await page.clock.setFixedTime(PROMO_FIXTURE_LIVE_AT)
    await openBackoffice(page)
    await page.getByRole('button', { name: 'Collectibles' }).click()
    await page.getByRole('button', { name: 'Promos' }).click()

    // Open the live boom promo via its row edit action (seed window spans 2026-06-08 → 06-14)
    await page.getByRole('row').filter({ hasText: 'Pack Boom' }).getByRole('button', { name: 'Edit' }).click()
    await expect(page.getByTestId('album-promo-editor')).toBeVisible()

    // Live lock: param disabled inside the locked fieldset, explainer present
    await expect(page.getByTestId('album-promo-lock-note')).toBeVisible()
    await expect(page.getByTestId('album-promo-param')).toBeDisabled()
    // Generated copy preview comes from config
    await expect(page.getByTestId('album-promo-copy-preview')).toContainText(/\+1 card/i)
    await page.screenshot({ path: `${SCREENSHOT_DIR}/bo-promo-editor-live-locks.png` })

    // End now pulls the edited window shut after confirm (saved status stays
    // live until the operator saves — the locks honestly track the saved row)
    await expect(page.getByTestId('album-promo-ends')).toHaveValue(/2026-06-14/)
    await page.getByTestId('album-promo-end-now').click()
    await page.getByRole('button', { name: 'End now' }).last().click()
    await expect(page.getByTestId('album-promo-ends')).not.toHaveValue(/2026-06-14/)
  })

  test('PlayFame regression: no event surfaces anywhere', async ({ page }) => {
    await openApp(page, '/albums?m=fe&b=playfame&lp=0&rp=0&w=390&vm=fixed', PLAYFAME_OPEN_OPTIONS)
    await expect(page.locator('.albums-page')).toBeVisible()
    await expect(page.getByTestId('town-event-banner')).toHaveCount(0)
    await expect(page.getByTestId('journal-tile-event-chip')).toHaveCount(0)

    await page.getByTestId('albums-page-shop-open').click()
    await expect(page.getByTestId('star-exchange-event-chip')).toHaveCount(0)
  })
})
